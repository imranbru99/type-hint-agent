import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Disclaimer",
  description: "Type Hint is a spelling practice desk. It is not a speech assessment and it does not listen.",
};

export default function DisclaimerPage() {
  return (
    <article className="prose">
      <p className="kicker">Disclaimer</p>
      <h1>A practice line, not a diagnosis</h1>
      <p>
        Respelling on Type Hint is a house style for remembering how a spelling is said. queue as KYOO is a teaching line. It is not a claim about every accent, and it is not a substitute for a speech and language therapist, a teacher in the room, or a dictionary your course assigns.
      </p>
      <p>
        A match means the typed letters agree with the stored letters after trim and case folding. A miss means they do not. Neither result is a score of pronunciation, because the desk never hears you. There is no microphone in the product.
      </p>
      <p>
        Filing lines such as 3 of 4. describe stored attempts. They are not grades, not medical records, and not a prediction of how a learner will read aloud. Editors should choose respellings they are willing to defend in class.
      </p>
    </article>
  );
}
