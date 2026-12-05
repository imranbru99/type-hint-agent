import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { filingScope } from "@/lib/scope";
import { requireUser } from "@/server/session";

export const metadata: Metadata = {
  title: "Filings",
  description: "TYPE_MATCH lines stored for words on the Type Hint desk.",
};

export default async function FilingsPage() {
  const user = await requireUser();
  const filings = await prisma.filing.findMany({
    where: filingScope(user),
    include: { word: true },
    orderBy: { createdAt: "desc" },
    take: 200,
  });
  return (
    <>
      <p className="kicker">Filings</p>
      <h1>Lines written by TYPE_MATCH</h1>
      <p>A line looks like 3 of 4. The newest line is also copied onto the word until the next attempt clears it.</p>
      {filings.length === 0 ? <p>No filings yet. An admin can run the job from the jobs page.</p> : null}
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>When</th>
              <th>Word</th>
              <th>Line</th>
            </tr>
          </thead>
          <tbody>
            {filings.map((filing) => (
              <tr key={filing.id}>
                <td>{formatWhen(filing.createdAt)}</td>
                <td>
                  <a href={`/words/${filing.wordId}`}>{filing.word.spelling}</a>
                </td>
                <td>{filing.line}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
