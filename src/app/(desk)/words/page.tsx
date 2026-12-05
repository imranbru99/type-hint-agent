import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { countAttempts } from "@/lib/respell";
import { wordScope } from "@/lib/scope";
import { requireUser } from "@/server/session";

export const metadata: Metadata = {
  title: "Words",
  description: "Words on your Type Hint desk, with the latest filed line.",
};

export default async function WordsPage({ searchParams }: { searchParams: Promise<{ archived?: string }> }) {
  const user = await requireUser();
  const query = await searchParams;
  const archived = query.archived === "1";
  const words = await prisma.hintWord.findMany({
    where: { ...wordScope(user), archived },
    include: { owner: true, attempts: true },
    orderBy: { spelling: "asc" },
  });
  return (
    <>
      <p className="kicker">{archived ? "Archived words" : "Open words"}</p>
      <h1>{archived ? "Archived slips" : "Words on the desk"}</h1>
      <div className="actions">
        <a className="btn" href="/words/new">
          New word
        </a>
        <a className="btn btn-quiet" href={archived ? "/words" : "/words?archived=1"}>
          {archived ? "Show open words" : "Show archived"}
        </a>
      </div>
      {words.length === 0 ? <p>Nothing in this list.</p> : null}
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Spelling</th>
              <th>Respelling</th>
              <th>Learner</th>
              <th>Count</th>
              <th>Filed line</th>
            </tr>
          </thead>
          <tbody>
            {words.map((word) => {
              const counts = countAttempts(word.attempts);
              return (
                <tr key={word.id}>
                  <td>
                    <a href={`/words/${word.id}`}>{word.spelling}</a>
                  </td>
                  <td>{word.respelling}</td>
                  <td>{word.owner.name}</td>
                  <td>{counts.line}</td>
                  <td>{word.filing || "Not filed yet"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
