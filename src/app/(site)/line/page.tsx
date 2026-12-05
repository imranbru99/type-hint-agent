import type { Metadata } from "next";
import { EXPECTED_LINE, typeLine } from "@/lib/respell";

export const metadata: Metadata = {
  title: "The filed line",
  description: "TYPE_MATCH files matched of attempts, such as 3 of 4. The line has no percent. The switch is typeEnabled.",
};

export default function LinePage() {
  return (
    <article className="prose">
      <p className="kicker">TYPE_MATCH</p>
      <h1>The line is matched of attempts.</h1>
      <p>
        When the job runs, it counts attempts on each open word and writes one sentence. Three matches out of four attempts become {EXPECTED_LINE} A word that nobody has typed yet becomes {typeLine(0, 0)} The full stop is part of the stored line.
      </p>
      <p>
        There is no percent in that sentence. A tutor who wants a percentage can divide the two numbers. The desk refuses to hide the count behind a rounded figure. 3 of 4. is the whole report.
      </p>
      <p>
        The switch is called typeEnabled. It lives in admin settings. When the flag is on, TYPE_MATCH writes a filing row and copies the same line onto the word. When the flag is off, the job finishes without writing. Attempts you already stored stay where they are. You can still type a new attempt either way. Filing waits for the flag.
      </p>
      <p>
        Run the job from the admin jobs button, or from the server with npm run jobs. Both paths read the same queue. A pass for every open word and a pass for one word id are separate jobs. A second pending job with the same target is not added twice.
      </p>
      <p>
        Each filing is kept. The word also stores the latest line and the time it was written. A new attempt clears that latest line, because the count is no longer current, until TYPE_MATCH runs again.
      </p>
    </article>
  );
}
