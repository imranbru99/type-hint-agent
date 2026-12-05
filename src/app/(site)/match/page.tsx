import type { Metadata } from "next";
import { respellingMatches } from "@/lib/respell";

export const metadata: Metadata = {
  title: "Match",
  description: "Type Hint matches a typed respelling after trim, ignoring case. KYOO matches kyoo. CUE does not.",
};

const rows = [
  { typed: "KYOO", stored: "KYOO", note: "Exact letters and case." },
  { typed: "kyoo", stored: "KYOO", note: "Same letters, different case." },
  { typed: "  KYOO  ", stored: "KYOO", note: "Spaces at both ends are trimmed." },
  { typed: "CUE", stored: "KYOO", note: "A different word, and the seeded miss." },
  { typed: "KERNL", stored: "KER-nl", note: "The hyphen is part of the stored line." },
];

export default function MatchPage() {
  return (
    <article>
      <p className="kicker">Match</p>
      <h1>Trim the ends. Ignore case.</h1>
      <p className="lede">
        An attempt matches when the typed line and the stored respelling are the same after both are trimmed and compared without case. The desk does not drop hyphens, does not forgive a missing letter, and does not listen to a voice.
      </p>
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Typed</th>
              <th>Stored</th>
              <th>Result</th>
              <th>Why</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const matched = respellingMatches(row.typed, row.stored);
              return (
                <tr key={`${row.typed}-${row.stored}`}>
                  <td>{row.typed}</td>
                  <td>{row.stored}</td>
                  <td>
                    <span className={matched ? "tag tag-match" : "tag tag-miss"}>{matched ? "Matched" : "Missed"}</span>
                  </td>
                  <td>{row.note}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p>
        The result is stored on the attempt at the moment you submit it. If an editor later changes the stored respelling, older attempts keep the result they earned. The filed line is cleared so the next TYPE_MATCH can count again.
      </p>
    </article>
  );
}
