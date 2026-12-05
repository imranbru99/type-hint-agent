import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { countAttempts } from "@/lib/respell";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "All words", description: "Every word on this Type Hint install." };

export default async function AdminWordsPage() {
  await requirePermission("words.read.all");
  const words = await prisma.hintWord.findMany({
    include: { owner: true, attempts: true },
    orderBy: { createdAt: "desc" },
  });
  return (
    <>
      <p className="kicker">Words</p>
      <h1>Every slip</h1>
      <p>
        <a className="btn" href="/admin/words/new">Add a word</a>
      </p>
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Spelling</th>
              <th>Respelling</th>
              <th>Learner</th>
              <th>Count</th>
              <th>Filed</th>
              <th>State</th>
            </tr>
          </thead>
          <tbody>
            {words.map((word) => {
              const counts = countAttempts(word.attempts);
              return (
                <tr key={word.id}>
                  <td><a href={`/admin/words/${word.id}`}>{word.spelling}</a></td>
                  <td>{word.respelling}</td>
                  <td>{word.owner.email}</td>
                  <td>{counts.line}</td>
                  <td>{word.filing || "Not filed yet"}</td>
                  <td>{word.archived ? "Archived" : "Open"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
