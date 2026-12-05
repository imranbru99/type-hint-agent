import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { resultLabel } from "@/lib/respell";
import { attemptScope } from "@/lib/scope";
import { requireUser } from "@/server/session";

export const metadata: Metadata = {
  title: "Attempts",
  description: "Typed respellings and whether each one matched.",
};

export default async function AttemptsPage() {
  const user = await requireUser();
  const attempts = await prisma.attempt.findMany({
    where: attemptScope(user),
    include: { word: true, typist: true },
    orderBy: { createdAt: "desc" },
    take: 200,
  });
  return (
    <>
      <p className="kicker">Attempts</p>
      <h1>What was typed</h1>
      <p>Each row is one submission. Matched means the trimmed line agreed with the stored respelling, ignoring case.</p>
      {attempts.length === 0 ? <p>No attempts yet.</p> : null}
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>When</th>
              <th>Word</th>
              <th>Typed</th>
              <th>Result</th>
              <th>By</th>
            </tr>
          </thead>
          <tbody>
            {attempts.map((attempt) => (
              <tr key={attempt.id}>
                <td>{formatWhen(attempt.createdAt)}</td>
                <td>
                  <a href={`/words/${attempt.wordId}`}>{attempt.word.spelling}</a>
                </td>
                <td>{attempt.typed}</td>
                <td>
                  <span className={attempt.matched ? "tag tag-match" : "tag tag-miss"}>{resultLabel(attempt.matched)}</span>
                </td>
                <td>{attempt.typist?.name || "Removed account"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
