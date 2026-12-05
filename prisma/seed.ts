import bcrypt from "bcryptjs";
import { prisma } from "../src/lib/db";
import { processDueJobs } from "../src/lib/jobs";
import { PERMISSIONS, STAFF_EXCLUDED, USER_PERMISSIONS } from "../src/lib/permissions";
import { EXPECTED_LINE, SEEDED_TYPED, SEEDED_WORDS, respellingMatches, typeLine } from "../src/lib/respell";

function article(blocks: string[]) {
  return blocks.join("\n\n");
}

async function main() {
  await prisma.filing.deleteMany();
  await prisma.attempt.deleteMany();
  await prisma.hintWord.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.contactMessage.deleteMany();
  await prisma.job.deleteMany();
  await prisma.rolePermission.deleteMany();
  await prisma.user.deleteMany();
  await prisma.permission.deleteMany();
  await prisma.role.deleteMany();
  await prisma.mediaAsset.deleteMany();
  await prisma.setting.deleteMany();
  await prisma.blogPost.deleteMany();
  await prisma.testimonial.deleteMany();
  await prisma.pricingPlan.deleteMany();

  const permissionRows = [];
  for (const item of PERMISSIONS) {
    permissionRows.push(await prisma.permission.create({ data: item }));
  }
  const excluded = new Set<string>(STAFF_EXCLUDED);
  const userKeys = new Set<string>(USER_PERMISSIONS);

  const adminRole = await prisma.role.create({
    data: {
      name: "ADMIN",
      description: "Full control of this Type Hint install, including roles, account deletion, typeEnabled, and every word.",
    },
  });
  const staffRole = await prisma.role.create({
    data: {
      name: "STAFF",
      description: "Desk staff. Add words, run TYPE_MATCH, and edit the journal. Cannot edit roles or delete accounts.",
    },
  });
  const userRole = await prisma.role.create({
    data: {
      name: "USER",
      description: "Learner desk. Keep your own words, type respellings, and download your own CSV.",
    },
  });

  await prisma.rolePermission.createMany({
    data: permissionRows.map((permission) => ({ roleId: adminRole.id, permissionId: permission.id })),
  });
  await prisma.rolePermission.createMany({
    data: permissionRows
      .filter((permission) => !excluded.has(permission.key))
      .map((permission) => ({ roleId: staffRole.id, permissionId: permission.id })),
  });
  await prisma.rolePermission.createMany({
    data: permissionRows
      .filter((permission) => userKeys.has(permission.key))
      .map((permission) => ({ roleId: userRole.id, permissionId: permission.id })),
  });

  const [adminHash, staffHash, userHash] = await Promise.all([
    bcrypt.hash("Admin12345!", 10),
    bcrypt.hash("Staff12345!", 10),
    bcrypt.hash("User12345!", 10),
  ]);

  const admin = await prisma.user.create({
    data: {
      email: "admin@typehint.test",
      passwordHash: adminHash,
      name: "Helen Quarry",
      phone: "01865 555 014",
      address: "4 Ruled Lane, Oxford",
      roleId: adminRole.id,
    },
  });
  await prisma.user.create({
    data: {
      email: "staff@typehint.test",
      passwordHash: staffHash,
      name: "Yusuf Rahman",
      phone: "01865 555 018",
      address: "4 Ruled Lane, Oxford",
      roleId: staffRole.id,
    },
  });
  const learner = await prisma.user.create({
    data: {
      email: "user@typehint.test",
      passwordHash: userHash,
      name: "Nora Pell",
      phone: "01865 555 042",
      address: "9 Margin Walk, Oxford",
      notifyOnMatch: true,
      roleId: userRole.id,
    },
  });

  await prisma.setting.createMany({
    data: [
      { key: "companyName", value: "Type Hint" },
      { key: "supportEmail", value: "hello@typehint.test" },
      { key: "deskName", value: "Copybook desk" },
      { key: "typeEnabled", value: "true" },
    ],
  });

  const words = [];
  for (const item of SEEDED_WORDS) {
    words.push(
      await prisma.hintWord.create({
        data: {
          ownerId: learner.id,
          authorId: admin.id,
          spelling: item.spelling,
          respelling: item.respelling,
          gloss: item.gloss,
        },
      }),
    );
  }

  const queue = words[0];
  const started = new Date("2026-11-02T09:00:00.000Z");
  for (let index = 0; index < SEEDED_TYPED.length; index += 1) {
    const typed = SEEDED_TYPED[index];
    await prisma.attempt.create({
      data: {
        wordId: queue.id,
        typistId: learner.id,
        typed,
        matched: respellingMatches(typed, queue.respelling),
        createdAt: new Date(started.getTime() + index * 60 * 60 * 1000),
      },
    });
  }

  await prisma.job.create({
    data: {
      type: "TYPE_MATCH",
      payload: JSON.stringify({}),
      status: "pending",
      createdById: admin.id,
    },
  });
  await processDueJobs();

  if (!respellingMatches("  kyoo ", "KYOO")) throw new Error("Trimmed lowercase kyoo did not match KYOO.");
  if (respellingMatches("CUE", "KYOO")) throw new Error("CUE matched KYOO.");
  if (typeLine(3, 4) !== EXPECTED_LINE) throw new Error(`typeLine was not ${EXPECTED_LINE}.`);

  const filed = await prisma.hintWord.findUnique({
    where: { id: queue.id },
    include: { attempts: true },
  });
  if (!filed) throw new Error("The queue word is missing.");
  if (filed.respelling !== "KYOO") throw new Error(`Respelling was "${filed.respelling}".`);
  if (filed.filing !== EXPECTED_LINE) throw new Error(`Filing was "${filed.filing}".`);
  const matched = filed.attempts.filter((attempt) => attempt.matched && attempt.typed === "KYOO").length;
  const missed = filed.attempts.filter((attempt) => !attempt.matched && attempt.typed === "CUE").length;
  if (filed.attempts.length !== 4 || matched !== 3 || missed !== 1) {
    throw new Error(`Expected 3 exact KYOO matches and 1 CUE miss, found ${matched} matches and ${missed} misses in ${filed.attempts.length}.`);
  }
  const attemptTotal = await prisma.attempt.count();
  if (attemptTotal !== 4) throw new Error(`Seed stored ${attemptTotal} attempts.`);
  const enabled = await prisma.setting.findUnique({ where: { key: "typeEnabled" } });
  if (enabled?.value !== "true") throw new Error("typeEnabled was not true.");
  const staffPerms = await prisma.rolePermission.findMany({
    where: { roleId: staffRole.id },
    include: { permission: true },
  });
  const staffKeys = new Set(staffPerms.map((row) => row.permission.key));
  if (staffKeys.has("users.delete") || staffKeys.has("roles.write")) {
    throw new Error("Staff role includes a permission the server actions refuse.");
  }
  if (!staffKeys.has("words.write.all")) throw new Error("Staff cannot add words.");
  if ((await prisma.job.count({ where: { status: "failed" } })) !== 0) throw new Error("Seed left a failed job.");
  const colonel = await prisma.hintWord.findFirst({ where: { spelling: "colonel" } });
  if (colonel?.filing !== "0 of 0.") throw new Error(`Empty word filing was "${colonel?.filing ?? ""}".`);
  if (colonel?.respelling !== "KER-nl") throw new Error("Colonel respelling changed.");

  await prisma.blogPost.createMany({
    data: [
      {
        slug: "queue-is-kyoo",
        title: "Queue is KYOO",
        excerpt: "The house example is the word queue. The stored respelling is KYOO. You type that line.",
        authorName: "Ida Marsh",
        published: true,
        publishedAt: new Date("2026-10-06T09:00:00.000Z"),
        content: article([
          "The house example on Type Hint is the word queue. It sits between two ruled lines, navy ink on a cream slip. The stored respelling is KYOO. A learner sees the spelling and types the respelling from memory.",
          "Match is a plain comparison. The desk trims spaces from both sides and ignores case. KYOO, kyoo, and a KYOO with extra spaces all count as the same line. CUE does not. Cue is a different word, and it is the miss in the seeded set.",
          "This install records four attempts on queue. Three of them are the exact stored respelling. One is CUE. TYPE_MATCH files the sentence 3 of 4. The full stop is part of the line. There is no percent beside it.",
          "Type Hint does not open a microphone and does not score a voice. If you want to hear queue said aloud, ask a person. Then come back and type KYOO.",
        ]),
      },
      {
        slug: "three-of-four",
        title: "What 3 of 4 means",
        excerpt: "TYPE_MATCH counts matched attempts and files a line such as 3 of 4. The line has no percent.",
        authorName: "Ida Marsh",
        published: true,
        publishedAt: new Date("2026-10-20T09:00:00.000Z"),
        content: article([
          "TYPE_MATCH is a job, not a button beside the slip. It reads the attempts stored on each open word, counts how many matched, and writes a line in the form matched of attempts.",
          "On the seeded word the count is three matches and one miss, so the filed line is 3 of 4. A word with no attempts files 0 of 0. The zero line means the slip is waiting, not that the learner failed.",
          "The switch is typeEnabled. When an admin turns it off, the job still runs and then stops before writing. Attempts you already typed stay on the word. The previous filing line stays until a later run with the switch on replaces it.",
          "Staff can queue the job and run it. Staff cannot change who holds a role, and staff cannot delete an account. Those two actions refuse anyone who is not an admin, even if a form is posted by hand.",
        ]),
      },
      {
        slug: "silent-letters-on-the-slip",
        title: "Silent letters on the slip",
        excerpt: "Colonel, knight, and island keep their spellings on the slip. The respelling is what you type.",
        authorName: "Ida Marsh",
        published: true,
        publishedAt: new Date("2026-11-03T09:00:00.000Z"),
        content: article([
          "English spellings hide sounds. Colonel keeps a spelling that looks unlike its sound, and the house respelling is KER-nl. Knight keeps letters that are not said, and the respelling is NYT. Island keeps a silent s, and the respelling is EYE-luhnd.",
          "The slip shows the spelling you must recognise. The field under it asks for the respelling you must remember. Psychology is a longer house word: the spelling starts with a silent p, and the stored line is sy-KOL-uh-jee. Capitals mark the stressed part. A hyphen marks a break you can see.",
          "Yacht is YOT. Subtle is SUT-l. Choir is KWY-er. These are house respellings for practice on this desk. They are a teaching line, not a claim that every dictionary prints the same letters.",
          "Change the stored respelling and the filed line clears. The old attempts remain, with the match result they earned at the time. Run TYPE_MATCH again when you want a fresh count.",
        ]),
      },
      {
        slug: "stress-marks-in-the-house-style",
        title: "Stress marks in the house style",
        excerpt: "Capitals mark the stressed part. A hyphen marks a break you can see. This note is still a draft.",
        authorName: "Ida Marsh",
        published: false,
        publishedAt: new Date("2026-11-18T09:00:00.000Z"),
        content: article([
          "Capitals in a respelling are a stress mark you can type on a normal keyboard. KYOO puts the whole syllable in capitals because queue is one stressed syllable. sy-KOL-uh-jee puts capitals only on KOL.",
          "A hyphen is not a sound. It shows where a reader can pause inside the line. KER-nl breaks colonel after the stressed part. The stored line includes the hyphen, and the match is exact after trim and case folding. KERNL does not match KER-nl.",
          "This note is still a draft on the desk. It is saved so an editor can finish the stress guide before it appears on the public journal.",
        ]),
      },
    ],
  });

  await prisma.testimonial.createMany({
    data: [
      {
        name: "Adebola Crane",
        role: "Adult literacy tutor",
        quote: "I finally stopped mixing queue with cue. The slip asks for KYOO, and the miss stays on the page.",
        sortOrder: 1,
        published: true,
      },
      {
        name: "Helen Voss",
        role: "Evening class lead",
        quote: "We file 3 of 4 and stop there. No percent, no recording, just the line.",
        sortOrder: 2,
        published: true,
      },
      {
        name: "Martin Adeyemi",
        role: "Spelling coach",
        quote: "Colonel is KER-nl on our desk. Learners type it. The spelling stays between the two rules.",
        sortOrder: 3,
        published: true,
      },
    ],
  });

  await prisma.pricingPlan.createMany({
    data: [
      {
        name: "Copybook",
        price: "£0",
        period: "for one learner",
        description: "A personal ruled slip for practice at home.",
        features: "Your own words and respellings\nTyped attempts with match or miss\nCSV of your words",
        highlighted: false,
        sortOrder: 1,
      },
      {
        name: "Form room",
        price: "£18",
        period: "per month",
        description: "A tutor seat beside the learners. Ask the desk. This site does not take payment.",
        features: "Staff may add words for any learner\nTYPE_MATCH from the jobs page\nJournal editing\nStaff cannot change roles or delete accounts",
        highlighted: true,
        sortOrder: 2,
      },
      {
        name: "Press",
        price: "£42",
        period: "per month",
        description: "The full install for a literacy desk that wants an audit trail.",
        features: "Admin roles and account removal\nAudit trail\ntypeEnabled switch\nEvery CSV",
        highlighted: false,
        sortOrder: 3,
      },
    ],
  });

  await prisma.mediaAsset.createMany({
    data: [
      {
        name: "Two rules",
        path: "/marks/two-rules.svg",
        mime: "image/svg+xml",
        note: "The brand mark: two navy rules on cream.",
      },
      {
        name: "Queue slip",
        path: "/marks/queue-slip.svg",
        mime: "image/svg+xml",
        note: "The word queue between two rules.",
      },
    ],
  });

  await prisma.contactMessage.create({
    data: {
      name: "Adebola Crane",
      email: "adebola@formroom.test",
      subject: "Form room seat for Thursday class",
      message:
        "We have twelve learners who mix queue and cue. Can a staff seat add the house respellings without being able to delete accounts?",
    },
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
