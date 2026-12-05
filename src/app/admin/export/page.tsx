import type { Metadata } from "next";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "Export", description: "Download every Type Hint word, attempt, and filing." };

export default async function AdminExportPage() {
  await requirePermission("export.words");
  return (
    <article>
      <p className="kicker">CSV</p>
      <h1>Full export</h1>
      <p>These files include every account&apos;s rows. Learner export on the desk is limited to that learner.</p>
      <ul>
        <li><a href="/api/words/export">Words</a></li>
        <li><a href="/api/attempts/export">Attempts</a></li>
        <li><a href="/api/filings/export">Filings</a></li>
      </ul>
    </article>
  );
}
