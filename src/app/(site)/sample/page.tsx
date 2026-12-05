import type { Metadata } from "next";
import { RuledSlip } from "@/components/slip";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { EXPECTED_LINE, countAttempts, resultLabel } from "@/lib/respell";

export const metadata: Metadata = {
  title: "Sample",
  description: "The seeded Type Hint word is queue / KYOO, with four attempts and a filed line of 3 of 4.",
};

export default async function SamplePage() {
  const word = await prisma.hintWord.findFirst({
    where: { spelling: "queue", respelling: "KYOO" },
    orderBy: { createdAt: "asc" },
    include: { attempts: { orderBy: { createdAt: "asc" } } },
  });
  const counts = countAttempts(word?.attempts || []);
  return (
    <article>
      <p className="kicker">Worked example</p>
      <h1>queue, four attempts, one miss</h1>
      <p className="lede">
        The fresh install stores the word queue with the respelling KYOO. Three attempts are the exact line KYOO. The fourth is CUE. The filed line is {word?.filing || EXPECTED_LINE}
      </p>
      <RuledSlip spelling="queue" caption="Stored respelling KYOO" filing={word?.filing || EXPECTED_LINE} />
      <p>
        {counts.matched} matched of {counts.attempts} attempts. The count on the slip and the count in the table are the same sentence: {counts.line}
      </p>
      {word ? (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>When</th>
                <th>Typed</th>
                <th>Result</th>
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
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p>The house word is not on this database yet. Run the seed, then open this page again.</p>
      )}
      <p>
        Sign in as the learner to type another attempt. A new attempt clears the filed line until TYPE_MATCH runs again.
      </p>
    </article>
  );
}
