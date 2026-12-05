import type { Metadata } from "next";
import { StateForm } from "@/components/forms";
import { WordFields } from "@/components/word-fields";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import { saveWord } from "@/server/word-actions";
import { requireUser } from "@/server/session";

export const metadata: Metadata = {
  title: "New word",
  description: "Add a spelling and the respelling a learner will type.",
};

export default async function NewWordPage() {
  const user = await requireUser();
  const showOwner = can(user, "words.write.all");
  const owners = showOwner
    ? await prisma.user.findMany({ where: { active: true }, orderBy: { name: "asc" }, select: { id: true, name: true, email: true } })
    : [];
  return (
    <>
      <p className="kicker">New word</p>
      <h1>Add a spelling and a respelling</h1>
      <p>Use plain letters. queue and KYOO are the house pattern. Staff may choose any learner. A learner adds the word to their own desk.</p>
      <StateForm action={saveWord} submit="Save word">
        <WordFields showOwner={showOwner} owners={owners} />
      </StateForm>
    </>
  );
}
