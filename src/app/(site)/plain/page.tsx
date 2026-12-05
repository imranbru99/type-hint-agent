import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Plain words",
  description: "Type Hint in short sentences: see a word, type how it sounds, keep the count.",
};

export default function PlainPage() {
  return (
    <article className="prose">
      <p className="kicker">Plain words</p>
      <h1>Type Hint in short sentences</h1>
      <p>You see a word. The word sits between two lines. The lines are navy. The paper is cream.</p>
      <p>You type how the word sounds, using the letters saved for that word. For queue, the saved letters are KYOO.</p>
      <p>If you type KYOO, it matches. If you type kyoo, it matches. If you add spaces at the ends, it still matches. If you type CUE, it does not match.</p>
      <p>The desk counts the matches. Four tries and three matches become the line 3 of 4.</p>
      <p>A person can add words for you if they are staff. Staff cannot delete your account. Staff cannot change your role. Only an admin can do those two things.</p>
      <p>The desk does not listen. You do not speak into it. You type.</p>
    </article>
  );
}
