import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { QueryNote } from "@/components/notes";
import { RuledSlip } from "@/components/slip";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { can } from "@/lib/permissions";
import { countAttempts, resultLabel } from "@/lib/respell";
import { canWriteWord } from "@/lib/scope";
import { typeEnabled } from "@/lib/settings";
import { setArchived, submitAttempt } from "@/server/word-actions";
import { requireUser } from "@/server/session";

export const metadata: Metadata = {
  title: "Word",
  description: "Read the spelling between two rules and type the stored respelling.",
};

export default async function WordPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const query = await searchParams;
  const word = await prisma.hintWord.findUnique({
    where: { id },
    include: {
      owner: true,
      author: true,
      attempts: { include: { typist: true }, orderBy: { createdAt: "desc" } },
      filings: { orderBy: { createdAt: "desc" }, take: 8 },
    },
  });
  if (!word) notFound();
  const allowed = word.ownerId === user.id || can(user, "words.read.all");
  if (!allowed) redirect("/forbidden");
  const counts = countAttempts(word.attempts);
  const canType = canWriteWord(user, word.ownerId);
  const enabled = await typeEnabled();
  const savedText =
    query.saved === "attempt"
      ? word.attempts[0]?.matched
        ? "Matched."
        : "Missed. Open the stored respelling if you want the letters."
      : "Saved.";
  return (
    <>
      <p className="kicker">{word.archived ? "Archived word" : "Open word"}</p>
      <h1>{word.spelling}</h1>
      <QueryNote
        saved={query.saved}
        error={query.error}
        savedText={savedText}
        errors={{
          typed: "Type a respelling in letters, such as KYOO.",
          archived: "Restore this word before another attempt.",
        }}
      />
      <RuledSlip spelling={word.spelling} caption={word.gloss || "Type the stored respelling under the rules."} filing={word.filing || undefined} />
      <dl className="meta">
        <div>
          <dt>Count so far</dt>
          <dd>{counts.line}</dd>
        </div>
        <div>
          <dt>Learner</dt>
          <dd>{word.owner.name}</dd>
        </div>
        <div>
          <dt>Written by</dt>
          <dd>{word.author?.name || "Unknown"}</dd>
        </div>
        <div>
          <dt>Filed</dt>
          <dd>{formatWhen(word.filedAt)}</dd>
        </div>
      </dl>
      {!enabled ? <p className="notice">typeEnabled is off. A new attempt is stored, and TYPE_MATCH will not file a line until the flag is on.</p> : null}
      {canType && !word.archived ? (
        <form action={submitAttempt} className="stack-form">
          <input type="hidden" name="wordId" value={word.id} />
          <label htmlFor="typed">
            Type the stored respelling
            <input id="typed" name="typed" autoComplete="off" spellCheck={false} required maxLength={80} />
          </label>
          <button className="btn" type="submit">
            Check respelling
          </button>
        </form>
      ) : null}
      {canType && word.archived ? <p className="notice">Restore this word before typing another attempt.</p> : null}
      {!canType ? <p className="notice">You can read this word. Typing stays with the learner or with staff who may edit it.</p> : null}
      <details>
        <summary>Show the stored respelling</summary>
        <p>
          The stored line is <strong>{word.respelling}</strong>. Match trims spaces and ignores case. Hyphens stay part of the line.
        </p>
      </details>
      <div className="actions">
        {canType ? (
          <a className="btn btn-quiet" href={`/words/${word.id}/edit`}>
            Edit the lines
          </a>
        ) : null}
        {canType ? (
          <form action={setArchived}>
            <input type="hidden" name="id" value={word.id} />
            <input type="hidden" name="archived" value={word.archived ? "false" : "true"} />
            <button className="btn btn-quiet" type="submit">
              {word.archived ? "Restore" : "Archive"}
            </button>
          </form>
        ) : null}
      </div>
      <h2>Attempts</h2>
      {word.attempts.length === 0 ? <p>No attempts yet.</p> : null}
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>When</th>
              <th>Typed</th>
              <th>Result</th>
              <th>By</th>
            </tr>
          </thead>
          <tbody>
            {word.attempts.map((attempt) => (
              <tr key={attempt.id}>
                <td>{formatWhen(attempt.createdAt)}</td>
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
      <h2>Filing history</h2>
      {word.filings.length === 0 ? <p>TYPE_MATCH has not written a line for this word.</p> : null}
      <ul>
        {word.filings.map((filing) => (
          <li key={filing.id}>
            {filing.line} <span className="muted">{formatWhen(filing.createdAt)}</span>
          </li>
        ))}
      </ul>
    </>
  );
}
