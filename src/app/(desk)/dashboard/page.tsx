import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { can } from "@/lib/permissions";
import { countAttempts, resultLabel } from "@/lib/respell";
import { typeEnabled } from "@/lib/settings";
import { attemptScope, wordScope } from "@/lib/scope";
import { requireUser } from "@/server/session";

export const metadata: Metadata = {
  title: "Today",
  description: "Your Type Hint words, recent attempts, and whether typeEnabled is on.",
};

export default async function DashboardPage() {
  const user = await requireUser();
  const [words, attempts, enabled] = await Promise.all([
    prisma.hintWord.findMany({
      where: { ...wordScope(user), archived: false },
      include: { owner: true, attempts: true },
      orderBy: { updatedAt: "desc" },
      take: 8,
    }),
    prisma.attempt.findMany({
      where: attemptScope(user),
      include: { word: true },
      orderBy: { createdAt: "desc" },
      take: 6,
    }),
    typeEnabled(),
  ]);
  const totals = countAttempts(words.flatMap((word) => word.attempts));
  return (
    <>
      <p className="kicker">Today</p>
      <h1>Hello, {user.name}</h1>
      <p>
        {enabled
          ? "typeEnabled is on. TYPE_MATCH will write a filing line."
          : "typeEnabled is off. You can still type. TYPE_MATCH will not file until the flag is on."}
        {can(user, "words.read.all") ? " You can see every open word on this install." : " This list is your own words."}
      </p>
      <dl className="meta">
        <div>
          <dt>Open words</dt>
          <dd>{words.length}</dd>
        </div>
        <div>
          <dt>Attempts in view</dt>
          <dd>{totals.line}</dd>
        </div>
        <div>
          <dt>Role</dt>
          <dd>{user.role}</dd>
        </div>
      </dl>
      <h2>Words</h2>
      {words.length === 0 ? (
        <p>
          No open words yet. <a href="/words/new">Add one</a>.
        </p>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Spelling</th>
                <th>Learner</th>
                <th>Filed line</th>
                <th>Filed</th>
              </tr>
            </thead>
            <tbody>
              {words.map((word) => (
                <tr key={word.id}>
                  <td>
                    <a href={`/words/${word.id}`}>{word.spelling}</a>
                  </td>
                  <td>{word.owner.name}</td>
                  <td>{word.filing || "Not filed yet"}</td>
                  <td>{formatWhen(word.filedAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <h2>Recent attempts</h2>
      {attempts.length === 0 ? <p>No attempts yet.</p> : null}
      <ul className="stack">
        {attempts.map((attempt) => (
          <li key={attempt.id}>
            <a href={`/words/${attempt.wordId}`}>{attempt.word.spelling}</a> · typed {attempt.typed} ·{" "}
            <span className={attempt.matched ? "tag tag-match" : "tag tag-miss"}>{resultLabel(attempt.matched)}</span>
            <span className="muted"> · {formatWhen(attempt.createdAt)}</span>
          </li>
        ))}
      </ul>
    </>
  );
}
