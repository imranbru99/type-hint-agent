import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { StateForm } from "@/components/forms";
import { WordFields } from "@/components/word-fields";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import { canWriteWord } from "@/lib/scope";
import { saveWord } from "@/server/word-actions";
import { requireUser } from "@/server/session";

export const metadata: Metadata = {
  title: "Edit word",
  description: "Edit a spelling, a stored respelling, or the gloss on Type Hint.",
};

export default async function EditWordPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const word = await prisma.hintWord.findUnique({ where: { id } });
  if (!word) notFound();
  if (!canWriteWord(user, word.ownerId)) redirect("/forbidden");
  const showOwner = can(user, "words.write.all");
  const owners = showOwner
    ? await prisma.user.findMany({ where: { active: true }, orderBy: { name: "asc" }, select: { id: true, name: true, email: true } })
    : [];
  return (
    <>
      <p className="kicker">Edit</p>
      <h1>Edit {word.spelling}</h1>
      <p>Changing the spelling or the respelling clears the filed line. Older attempts keep the result they earned.</p>
      <StateForm action={saveWord} submit="Save word">
        <WordFields word={word} showOwner={showOwner} owners={owners} />
      </StateForm>
    </>
  );
}
