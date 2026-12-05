import type { Metadata } from "next";
import { RuledSlip } from "@/components/slip";

export const metadata: Metadata = {
  title: "The slip",
  description: "The Type Hint slip is cream paper with two navy rules. The spelling sits between the rules.",
};

export default function SlipPage() {
  return (
    <article className="prose">
      <p className="kicker">The slip</p>
      <h1>Two rules, navy on cream</h1>
      <p>
        Every practice word is drawn the same way. A cream rectangle. A navy rule. The spelling. A second navy rule. Nothing else sits between those lines. The gloss, the typed attempt, and the filed count live outside the pair of rules so the word stays easy to read.
      </p>
      <RuledSlip spelling="queue" caption="The spelling is the only text between the rules." />
      <p>
        Light slip and dark slip change the desk around the paper. The slip itself stays cream with navy ink, in both themes, so the house palette does not flip when the room does. The left edge of the page is a single vertical margin, the way a copybook keeps a red or blue line. Here that margin is navy in the light theme and cream in the dark theme.
      </p>
      <p>
        The slip is not a card you turn over. There is no second face and no pair of practice buttons. You read the word, then you type. If you are stuck, the word page can show the stored respelling. That reveal is text on the page, the same letters a tutor would write in the margin.
      </p>
      <p>
        Archive a word when the class has finished with it. An archived slip stays in the history and drops out of the next all-words TYPE_MATCH pass. Restore it and it can be filed again.
      </p>
    </article>
  );
}
