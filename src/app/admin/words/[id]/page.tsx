import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { countAttempts, resultLabel } from "@/lib/respell";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "Word record", description: "A word, its attempts, and its filing line." };

export default async function AdminWordPage({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission("words.read.all");
  const { id } = await params;
  const word = await prisma.hintWord.findUnique({
    where: { id },
    include: { owner: true, author: true, attempts: { orderBy: { createdAt: "desc" } }, filings: { orderBy: { createdAt: "desc" }, take: 10 } },
  });
  if (!word) notFound();
  const counts = countAttempts(word.attempts);
  return (
    <>
      <p className="kicker">Word</p>
      <h1>{word.spelling}</h1>
      <p>Stored respelling: {word.respelling}</p>
      <dl className="meta">
        <div><dt>Learner</dt><dd>{word.owner.email}</dd></div>
        <div><dt>Author</dt><dd>{word.author?.email || "Unknown"}</dd></div>
        <div><dt>Count</dt><dd>{counts.line}</dd></div>
        <div><dt>Filed</dt><dd>{word.filing || "Not filed yet"} · {formatWhen(word.filedAt)}</dd></div>
      </dl>
      <p>{word.gloss}</p>
      <div className="actions">
        <a className="btn" href={`/words/${word.id}`}>Open on the desk</a>
        <a className="btn btn-quiet" href={`/words/${word.id}/edit`}>Edit</a>
      </div>
      <h2>Attempts</h2>
      <ul>
        {word.attempts.map((attempt) => (
          <li key={attempt.id}>{attempt.typed} · {resultLabel(attempt.matched)} · {formatWhen(attempt.createdAt)}</li>
        ))}
      </ul>
      <h2>Filings</h2>
      <ul>
        {word.filings.map((filing) => (
          <li key={filing.id}>{filing.line} · {formatWhen(filing.createdAt)}</li>
        ))}
      </ul>
      <p className="muted">Id for a single-word job: {word.id}</p>
    </>
  );
}
