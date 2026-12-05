import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "All filings", description: "Every TYPE_MATCH line on this Type Hint install." };

export default async function AdminFilingsPage() {
  await requirePermission("words.read.all");
  const filings = await prisma.filing.findMany({
    include: { word: true },
    orderBy: { createdAt: "desc" },
    take: 300,
  });
  return (
    <>
      <p className="kicker">Filings</p>
      <h1>Every filed line</h1>
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr><th>When</th><th>Word</th><th>Line</th></tr>
          </thead>
          <tbody>
            {filings.map((filing) => (
              <tr key={filing.id}>
                <td>{formatWhen(filing.createdAt)}</td>
                <td><a href={`/admin/words/${filing.wordId}`}>{filing.word.spelling}</a></td>
                <td>{filing.line}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
