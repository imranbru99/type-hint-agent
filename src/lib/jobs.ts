import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { typeLine } from "@/lib/respell";
import { typeEnabled } from "@/lib/settings";

export function parseTypePayload(payload: string) {
  let parsed: unknown;
  try {
    parsed = JSON.parse(payload);
  } catch {
    throw new Error("Job payload is not valid JSON.");
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("Job payload must be an object.");
  }
  const raw = parsed as { wordId?: unknown };
  if (raw.wordId == null || raw.wordId === "") return { wordId: undefined };
  if (typeof raw.wordId !== "string" || raw.wordId.length < 8) {
    throw new Error("wordId is not a word id.");
  }
  return { wordId: raw.wordId };
}

export async function applyTypeMatch(wordId: string | undefined, actorId: string | null) {
  const words = await prisma.hintWord.findMany({
    where: wordId ? { id: wordId } : { archived: false },
    include: { owner: true, attempts: true },
    orderBy: { createdAt: "asc" },
  });

  if (wordId && words.length === 0) {
    throw new Error("wordId does not match a word.");
  }

  const enabled = await typeEnabled();
  if (!enabled) {
    return `typeEnabled is off. TYPE_MATCH saw ${words.length} word(s). No filing was written.`;
  }

  let notices = 0;
  const filedAt = new Date();

  for (const word of words) {
    const matched = word.attempts.filter((attempt) => attempt.matched).length;
    const line = typeLine(matched, word.attempts.length);
    await prisma.$transaction([
      prisma.filing.create({ data: { wordId: word.id, line } }),
      prisma.hintWord.update({
        where: { id: word.id },
        data: { filing: line, filedAt },
      }),
    ]);

    if (word.owner.active && word.owner.notifyOnMatch) {
      await prisma.notification.create({
        data: {
          userId: word.ownerId,
          title: word.spelling,
          body: line,
        },
      });
      notices += 1;
    }
  }

  await writeAudit(actorId, "word.file", "Job", null, `TYPE_MATCH filed ${words.length} word(s).`);

  return `TYPE_MATCH filed ${words.length} word(s) because typeEnabled is on. Wrote ${notices} notice(s).`;
}

export async function enqueueTypeMatch(wordId: string | undefined, createdById: string) {
  const pending = await prisma.job.findMany({
    where: { type: "TYPE_MATCH", status: "pending" },
    select: { payload: true },
  });
  const target = wordId ?? "";
  const duplicate = pending.some((job) => {
    try {
      const parsed = JSON.parse(job.payload) as { wordId?: string };
      return (parsed.wordId ?? "") === target;
    } catch {
      return false;
    }
  });
  if (duplicate) return null;

  return prisma.job.create({
    data: {
      type: "TYPE_MATCH",
      payload: JSON.stringify(wordId ? { wordId } : {}),
      status: "pending",
      runAt: new Date(),
      createdById,
    },
  });
}

async function runJob(type: string, payload: string, actorId: string | null) {
  if (type !== "TYPE_MATCH") {
    throw new Error(`No handler is registered for job type ${type}.`);
  }
  const parsed = parseTypePayload(payload);
  return applyTypeMatch(parsed.wordId, actorId);
}

export async function processDueJobs(now = new Date()) {
  const due = await prisma.job.findMany({
    where: { status: "pending", runAt: { lte: now } },
    orderBy: { runAt: "asc" },
    take: 25,
  });
  const summary = { processed: 0, completed: 0, failed: 0 };

  for (const job of due) {
    const locked = await prisma.job.updateMany({
      where: { id: job.id, status: "pending" },
      data: { status: "processing", attempts: { increment: 1 } },
    });
    if (locked.count === 0) continue;
    summary.processed += 1;
    try {
      const result = await runJob(job.type, job.payload, job.createdById);
      await prisma.job.update({
        where: { id: job.id },
        data: { status: "completed", result: result.slice(0, 4000), lastError: "" },
      });
      summary.completed += 1;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Job failed";
      await prisma.job.update({
        where: { id: job.id },
        data: { status: "failed", lastError: message.slice(0, 1000) },
      });
      summary.failed += 1;
    }
  }

  return summary;
}
