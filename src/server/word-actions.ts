"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import { readLine, readableLine, respellingMatches } from "@/lib/respell";
import { canWriteWord } from "@/lib/scope";
import type { FormState } from "@/lib/types";
import { cleanText } from "@/lib/validators";
import { requireUser } from "@/server/session";

export async function saveWord(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const id = String(formData.get("id") || "");
  const spelling = readLine(formData.get("spelling"));
  const respelling = readLine(formData.get("respelling"));
  const gloss = cleanText(formData.get("gloss"), 180);
  const ownerIdField = String(formData.get("ownerId") || "");

  if (!readableLine(spelling)) {
    return { error: "Enter the word in plain letters, such as queue." };
  }
  if (!readableLine(respelling)) {
    return { error: "Enter the stored respelling in plain letters, such as KYOO." };
  }

  if (id) {
    const existing = await prisma.hintWord.findUnique({ where: { id } });
    if (!existing) return { error: "That word is not on the desk." };
    if (!canWriteWord(user, existing.ownerId)) redirect("/forbidden");

    let ownerId = existing.ownerId;
    if (ownerIdField && ownerIdField !== existing.ownerId) {
      if (!can(user, "words.write.all")) redirect("/forbidden");
      const owner = await prisma.user.findUnique({ where: { id: ownerIdField } });
      if (!owner) return { error: "Choose a learner." };
      ownerId = owner.id;
    }

    const changed = existing.spelling !== spelling || existing.respelling !== respelling;
    await prisma.hintWord.update({
      where: { id },
      data: {
        spelling,
        respelling,
        gloss,
        ownerId,
        ...(changed ? { filing: "", filedAt: null } : {}),
      },
    });
    await writeAudit(
      user.id,
      "word.update",
      "HintWord",
      id,
      changed ? "Updated a word. The previous filing line was cleared." : "Updated a word gloss.",
    );
    revalidatePath("/words");
    revalidatePath(`/words/${id}`);
    revalidatePath("/admin/words");
    redirect(`/words/${id}?saved=1`);
  }

  if (!can(user, "words.write.own") && !can(user, "words.write.all")) redirect("/forbidden");

  let ownerId = user.id;
  if (can(user, "words.write.all")) {
    if (ownerIdField) {
      const owner = await prisma.user.findUnique({ where: { id: ownerIdField } });
      if (!owner) return { error: "Choose a learner." };
      ownerId = owner.id;
    }
  } else if (ownerIdField && ownerIdField !== user.id) {
    redirect("/forbidden");
  }

  const created = await prisma.hintWord.create({
    data: { spelling, respelling, gloss, ownerId, authorId: user.id },
  });
  await writeAudit(user.id, "word.create", "HintWord", created.id, "Added a word.");
  revalidatePath("/words");
  revalidatePath("/admin/words");
  redirect(`/words/${created.id}?saved=1`);
}

export async function submitAttempt(formData: FormData) {
  const user = await requireUser();
  const wordId = String(formData.get("wordId") || "");
  const typed = readLine(formData.get("typed"));
  const word = await prisma.hintWord.findUnique({ where: { id: wordId } });
  if (!word) redirect("/words");
  if (!canWriteWord(user, word.ownerId)) redirect("/forbidden");
  if (word.archived) redirect(`/words/${wordId}?error=archived`);
  if (!readableLine(typed)) redirect(`/words/${wordId}?error=typed`);

  const matched = respellingMatches(typed, word.respelling);
  await prisma.attempt.create({
    data: { wordId, typistId: user.id, typed, matched },
  });
  await prisma.hintWord.update({
    where: { id: wordId },
    data: { filing: "", filedAt: null },
  });
  await writeAudit(user.id, "attempt.type", "HintWord", wordId, matched ? "Stored a matched attempt." : "Stored a missed attempt.");
  revalidatePath(`/words/${wordId}`);
  revalidatePath("/attempts");
  revalidatePath("/dashboard");
  revalidatePath("/filings");
  redirect(`/words/${wordId}?saved=attempt`);
}

export async function setArchived(formData: FormData) {
  const user = await requireUser();
  const id = String(formData.get("id") || "");
  const archived = formData.get("archived") === "true";
  const word = await prisma.hintWord.findUnique({ where: { id } });
  if (!word) redirect("/words");
  if (!canWriteWord(user, word.ownerId)) redirect("/forbidden");
  await prisma.hintWord.update({ where: { id }, data: { archived } });
  await writeAudit(user.id, archived ? "word.archive" : "word.restore", "HintWord", id, archived ? "Archived a word." : "Restored a word.");
  revalidatePath("/words");
  revalidatePath(`/words/${id}`);
  revalidatePath("/admin/words");
  redirect(`/words/${id}?saved=1`);
}
