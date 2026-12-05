import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Features",
  description: "Words, typed respellings, TYPE_MATCH filings, roles, CSV, a journal, and a dark and light slip.",
};

const features = [
  {
    title: "Ruled slip",
    body: "The spelling sits between two navy rules on cream. Dark and light change the desk around the slip. The slip keeps the house palette.",
  },
  {
    title: "Typed attempt",
    body: "The learner types the stored respelling. The desk stores the trimmed line and whether it matched. There is no second button that stands in for the answer.",
  },
  {
    title: "TYPE_MATCH",
    body: "A job writes matched of attempts. The seeded queue word files 3 of 4. The flag that allows the write is typeEnabled.",
  },
  {
    title: "Roles",
    body: "Admin, staff, and learner. Staff may add words. Staff cannot edit roles or delete users, and the server actions refuse those requests.",
  },
  {
    title: "CSV",
    body: "Download words, attempts, or filing lines. A learner receives their own rows. A person with export access receives the install.",
  },
  {
    title: "Journal and pages",
    body: "A real journal, a contact form that stores the message on the desk, listed prices with no checkout, and a register of local mark files.",
  },
];

export default function FeaturesPage() {
  return (
    <article>
      <p className="kicker">Features</p>
      <h1>What the desk actually does</h1>
      <p className="lede">
        Type Hint is a practice book with accounts, a job queue, and a public site. It is not a speech lab. It compares letters.
      </p>
      <div className="grid-2">
        {features.map((feature) => (
          <article className="panel" key={feature.title}>
            <h2>{feature.title}</h2>
            <p>{feature.body}</p>
          </article>
        ))}
      </div>
    </article>
  );
}
