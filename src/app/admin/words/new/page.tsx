import type { Metadata } from "next";
import { StateForm } from "@/components/forms";
import { WordFields } from "@/components/word-fields";
import { prisma } from "@/lib/db";
import { saveWord } from "@/server/word-actions";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "Add a word", description: "Staff and admins add a word for a learner." };

export default async function AdminNewWordPage() {
  await requirePermission("words.write.all");
  const owners = await prisma.user.findMany({
    where: { active: true },
    orderBy: { name: "asc" },
    select: { id: true, name: true, email: true },
  });
  return (
    <>
      <p className="kicker">New word</p>
      <h1>Add a word for a learner</h1>
      <p>Staff may add words. This form does not change a role and does not delete an account.</p>
      <StateForm action={saveWord} submit="Save word">
        <WordFields showOwner owners={owners} />
      </StateForm>
    </>
  );
}
