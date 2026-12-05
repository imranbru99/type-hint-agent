import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { resultLabel } from "@/lib/respell";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "All attempts", description: "Every typed respelling on this Type Hint install." };

export default async function AdminAttemptsPage() {
  await requirePermission("words.read.all");
  const attempts = await prisma.attempt.findMany({
    include: { word: true, typist: true },
    orderBy: { createdAt: "desc" },
    take: 300,
  });
  return (
    <>
      <p className="kicker">Attempts</p>
      <h1>Every typed line</h1>
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr><th>When</th><th>Word</th><th>Typed</th><th>Result</th><th>Typist</th></tr>
          </thead>
          <tbody>
            {attempts.map((attempt) => (
              <tr key={attempt.id}>
                <td>{formatWhen(attempt.createdAt)}</td>
                <td><a href={`/admin/words/${attempt.wordId}`}>{attempt.word.spelling}</a></td>
                <td>{attempt.typed}</td>
                <td>{resultLabel(attempt.matched)}</td>
                <td>{attempt.typist?.email || "Removed account"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
