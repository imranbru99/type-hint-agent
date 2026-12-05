import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Accessibility",
  description: "Keyboard access, labels, contrast, and the dark and light slip on Type Hint.",
};

export default function AccessibilityPage() {
  return (
    <article className="prose">
      <p className="kicker">Accessibility</p>
      <h1>The slip is text, and the desk can be keyed</h1>
      <p>
        Words are real text in a serif face, not pictures of letters. The two rules are decorative lines around that text. A screen reader meets the spelling as text and the attempt field with a visible label: type the stored respelling.
      </p>
      <p>
        Navy on cream is the practice surface in both themes, chosen for a clear contrast. The surrounding desk switches between a cream room and a navy room. The control is in the header and remembers the choice in this browser. If you have not chosen, the desk follows the system preference.
      </p>
      <p>
        Forms use labels, and errors are announced. Buttons are ordinary buttons. There is no time limit on an attempt. There is no drag action and no gesture that replaces the form. A skip link moves to the main content.
      </p>
      <p>
        If a page blocks you, write through the contact form and name the page and the assistive technology you use. The public address is hello@typehint.test.
      </p>
    </article>
  );
}
