import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Guide",
  description: "How to add a word, type a respelling, and read a TYPE_MATCH line on Type Hint.",
};

export default function GuidePage() {
  return (
    <article className="prose">
      <p className="kicker">Guide</p>
      <h1>From a blank slip to a filed line</h1>
      <h2>Add a word</h2>
      <p>
        Open New word. Type the spelling learners should recognise, then the respelling they should produce. queue and KYOO are the pattern. A short gloss helps you remember which sense you meant. Staff can assign the word to any active account. Learners save it on their own desk.
      </p>
      <h2>Type an attempt</h2>
      <p>
        Open the word. The spelling sits between two rules. Type the respelling and choose Check respelling. The desk trims the ends and ignores case. KYOO, kyoo, and a KYOO with extra spaces all match. CUE does not. The stored respelling stays behind the reveal until you ask for it.
      </p>
      <h2>Read the line</h2>
      <p>
        A new attempt clears the latest filing, because the count changed. TYPE_MATCH writes it back as matched of attempts, for example 3 of 4. A word with no attempts files 0 of 0. The flag typeEnabled must be on. Admins and staff run the job from Admin, Jobs, or with npm run jobs.
      </p>
      <h2>Who may change what</h2>
      <p>
        You can edit your own words. Staff can edit words for other learners. Staff cannot change a role and cannot delete an account. Those requests are refused in the server action. Archive a word when a class is finished with it. Archived words stay in history and skip the all-words filing pass.
      </p>
    </article>
  );
}
