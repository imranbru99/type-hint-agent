import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Server error",
  description: "What a Type Hint server error means, and how to try the page again.",
};

export default function ServerErrorPage() {
  return (
    <article className="prose">
      <p className="kicker">Server error</p>
      <h1>When a page cannot finish</h1>
      <p>
        This page explains a server error. It does not raise one. If a view throws while it is rendering, Type Hint shows a short error screen with a try-again button. If the root of the app fails, a plainer screen appears with the same choice.
      </p>
      <p>
        Your words and attempts stay in the database. A failed render does not delete them. Sign in again if the session cookie was cleared, then open the word you were typing. If the filed line looks stale, an admin can run TYPE_MATCH from the jobs button or with npm run jobs.
      </p>
      <p>
        If the same page fails twice, write through the contact form. Name the address you opened and the time. Include no password in that message.
      </p>
      <p>
        <a className="btn" href="/">
          Back to the slip
        </a>
      </p>
    </article>
  );
}
