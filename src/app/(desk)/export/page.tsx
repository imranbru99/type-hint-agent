import type { Metadata } from "next";
import { can } from "@/lib/permissions";
import { requireUser } from "@/server/session";

export const metadata: Metadata = {
  title: "CSV",
  description: "Download Type Hint words, attempts, and filing lines as CSV.",
};

export default async function ExportPage() {
  const user = await requireUser();
  const all = can(user, "export.words");
  return (
    <article>
      <p className="kicker">CSV</p>
      <h1>Download the rows</h1>
      <p>
        {all
          ? "This account can export every word, attempt, and filing on the install."
          : "This account exports rows for its own words."}{" "}
        Files use UTF-8 and a comma between columns. A field that contains a comma is quoted.
      </p>
      <ul>
        <li>
          <a href="/api/words/export">Words</a> — spelling, respelling, gloss, filing line, matched, missed, attempts.
        </li>
        <li>
          <a href="/api/attempts/export">Attempts</a> — what was typed, and whether it matched.
        </li>
        <li>
          <a href="/api/filings/export">Filings</a> — each TYPE_MATCH line, including older ones.
        </li>
      </ul>
    </article>
  );
}
