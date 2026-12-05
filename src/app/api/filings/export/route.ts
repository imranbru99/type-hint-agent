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
  const filings = await prisma.filing.findMany({
    where: all ? {} : { word: { ownerId: user.id } },
    include: { word: true },
    orderBy: { createdAt: "asc" },
  });
  const rows = [
    ["id", "word_id", "spelling", "line", "created_at"],
    ...filings.map((filing) => [filing.id, filing.wordId, filing.word.spelling, filing.line, filing.createdAt.toISOString()]),
  ];
  return new NextResponse(toCsv(rows), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="type-hint-filings.csv"',
    },
  });
}
