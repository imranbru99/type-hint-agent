import { NextResponse } from "next/server";
import { toCsv } from "@/lib/csv";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import { getSessionUser } from "@/server/session";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return new NextResponse("Sign in required.", { status: 401 });
  const all = can(user, "export.words");
  if (!all && !can(user, "words.read.own")) return new NextResponse("Forbidden.", { status: 403 });
  const attempts = await prisma.attempt.findMany({
    where: all ? {} : { word: { ownerId: user.id } },
    include: { word: true, typist: true },
    orderBy: { createdAt: "asc" },
  });
  const rows = [
    ["id", "word_id", "spelling", "respelling", "typist_email", "typed", "matched", "created_at"],
    ...attempts.map((attempt) => [
      attempt.id,
      attempt.wordId,
      attempt.word.spelling,
      attempt.word.respelling,
      attempt.typist?.email || "",
      attempt.typed,
      attempt.matched,
      attempt.createdAt.toISOString(),
    ]),
  ];
  return new NextResponse(toCsv(rows), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="type-hint-attempts.csv"',
    },
  });
}
