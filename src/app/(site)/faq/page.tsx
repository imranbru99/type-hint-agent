import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Questions",
  description: "Answers about typed respellings, the 3 of 4 line, typeEnabled, staff limits, and what Type Hint does not do.",
};

const questions = [
  {
    q: "What do I type?",
    a: "The stored respelling, not the spelling. For queue, the stored line on this install is KYOO.",
  },
  {
    q: "Is kyoo the same as KYOO?",
    a: "Yes. Match trims spaces at the ends and ignores case. A hyphen or a missing letter still counts as a miss.",
  },
  {
    q: "Why is the seeded line 3 of 4?",
    a: "The word queue has four attempts. Three are the exact respelling KYOO. One is CUE, which does not match. TYPE_MATCH files 3 of 4.",
  },
  {
    q: "Does the line include a percent?",
    a: "No. The filed sentence is the two counts and a full stop. Tutors who want a percent can divide the numbers themselves.",
  },
  {
    q: "What is typeEnabled?",
    a: "A setting flag. When it is on, TYPE_MATCH writes filing lines. When it is off, the job runs and writes nothing. You can still type attempts.",
  },
  {
    q: "Can staff delete my account or change my role?",
    a: "No. Those server actions check for an admin and refuse everyone else, including staff.",
  },
  {
    q: "Can staff add a word for me?",
    a: "Yes. Staff may add and edit words for any learner. That permission does not extend to roles or deletion.",
  },
  {
    q: "Is there a microphone?",
    a: "No. Type Hint never asks for a microphone, never stores audio, and never sends speech to a model.",
  },
  {
    q: "Can I pay on this page?",
    a: "No. Prices are listed so you can read them. Payment, if any, is arranged with a person. There is no checkout.",
  },
];

export default function FaqPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: questions.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };
  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <p className="kicker">Questions</p>
      <h1>Short answers</h1>
      <dl className="plain">
        {questions.map((item) => (
          <div key={item.q}>
            <dt>{item.q}</dt>
            <dd>{item.a}</dd>
          </div>
        ))}
      </dl>
    </article>
  );
}
