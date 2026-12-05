import type { Metadata } from "next";
import { SEEDED_WORDS } from "@/lib/respell";

export const metadata: Metadata = {
  title: "House respellings",
  description: "The published Type Hint word list, from queue / KYOO to psychology / sy-KOL-uh-jee.",
};

export default function RespellingsPage() {
  return (
    <article>
      <p className="kicker">House list</p>
      <h1>Spellings and the lines stored with them</h1>
      <p className="lede">
        These eight words ship with the desk. Capitals mark the stressed part. A hyphen is part of the stored line, so KER-nl does not match KERNL. Words you add on a private desk stay on that desk. This page is the published house list only.
      </p>
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Spelling</th>
              <th>Respelling</th>
              <th>Gloss</th>
            </tr>
          </thead>
          <tbody>
            {SEEDED_WORDS.map((word) => (
              <tr key={word.spelling}>
                <td>{word.spelling}</td>
                <td>{word.respelling}</td>
                <td>{word.gloss}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>
        queue is the only house word with attempts on a fresh install. The other seven are ready to type. A word with no attempts files 0 of 0. when TYPE_MATCH runs.
      </p>
    </article>
  );
}
