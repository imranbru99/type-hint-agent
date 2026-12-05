import { NextResponse } from "next/server";
import { toCsv } from "@/lib/csv";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import { countAttempts } from "@/lib/respell";
import { getSessionUser } from "@/server/session";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return new NextResponse("Sign in required.", { status: 401 });
  const all = can(user, "export.words");
  if (!all && !can(user, "words.read.own")) return new NextResponse("Forbidden.", { status: 403 });
  const words = await prisma.hintWord.findMany({
    where: all ? {} : { ownerId: user.id },
    include: { owner: true, author: true, attempts: true },
    orderBy: { createdAt: "asc" },
  });
  const rows = [
    ["id", "owner_email", "author_email", "spelling", "respelling", "gloss", "filing", "filed_at", "matched", "missed", "attempts", "archived", "created_at"],
    ...words.map((word) => {
      const counts = countAttempts(word.attempts);
      return [
        word.id,
        word.owner.email,
        word.author?.email || "",
        word.spelling,
        word.respelling,
        word.gloss,
        word.filing,
        word.filedAt ? word.filedAt.toISOString() : "",
        counts.matched,
        counts.missed,
        counts.attempts,
        word.archived,
        word.createdAt.toISOString(),
      ];
    }),
  ];
  return new NextResponse(toCsv(rows), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="type-hint-words.csv"',
    },
  });
}
