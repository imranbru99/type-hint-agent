import type { Metadata } from "next";
import { RuledSlip } from "@/components/slip";
import { prisma } from "@/lib/db";
import { formatDay } from "@/lib/format";
import { EXPECTED_LINE, SEEDED_WORDS } from "@/lib/respell";

export const metadata: Metadata = {
  title: "Type the stored respelling",
  description:
    "Type Hint shows a word between two navy rules on cream and asks you to type the stored respelling. Match is trimmed and case-insensitive.",
};

export default async function HomePage() {
  const [posts, quotes, filed] = await Promise.all([
    prisma.blogPost.findMany({ where: { published: true }, orderBy: { publishedAt: "desc" }, take: 3 }),
    prisma.testimonial.findMany({ where: { published: true }, orderBy: { sortOrder: "asc" } }),
    prisma.hintWord.findFirst({
      where: { spelling: "queue", respelling: "KYOO" },
      orderBy: { createdAt: "asc" },
    }),
  ]);
  const sample = SEEDED_WORDS[0];
  const line = filed?.filing || EXPECTED_LINE;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Type Hint",
    applicationCategory: "EducationalApplication",
    operatingSystem: "Web",
    description:
      "A copybook desk. A word sits between two ruled lines. The learner types the stored respelling. TYPE_MATCH files a line such as 3 of 4.",
    url: process.env.APP_URL || "http://localhost:3000",
    offers: { "@type": "Offer", price: "0", priceCurrency: "GBP" },
    author: { "@type": "Person", name: "Imran Ahmed", url: "https://github.com/imranbru99" },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <p className="kicker">Copybook desk</p>
      <h1>A word between two ruled lines.</h1>
      <p className="lede">
        Type Hint shows the spelling and asks you to type the stored respelling. The house example is queue. The stored line is KYOO. Match trims spaces and ignores case. TYPE_MATCH then files a sentence such as {line}
      </p>
      <RuledSlip spelling={sample.spelling} caption={`Stored respelling ${sample.respelling}`} filing={line} />
      <div className="link-row">
        <a className="btn" href="/sample">
          See the four attempts
        </a>
        <a className="btn btn-quiet" href="/line">
          How the line is filed
        </a>
      </div>
      <h2>How a practice turn works</h2>
      <div className="grid-3 steps">
        <article className="panel">
          <h3>Read the word</h3>
          <p>The spelling sits between two navy rules on a cream slip. queue is the worked example on this install.</p>
        </article>
        <article className="panel">
          <h3>Type the respelling</h3>
          <p>You type KYOO, kyoo, or KYOO with stray spaces. All three match. CUE does not, because it is a different line.</p>
        </article>
        <article className="panel">
          <h3>File the count</h3>
          <p>TYPE_MATCH writes matched of attempts, with a full stop. The seeded word files {EXPECTED_LINE}</p>
        </article>
      </div>
      <h2>From the journal</h2>
      {posts.length === 0 ? <p>The journal is empty on this install.</p> : null}
      <ul className="stack">
        {posts.map((post) => (
          <li key={post.id}>
            <article>
              <h3>
                <a href={`/blog/${post.slug}`}>{post.title}</a>
              </h3>
              <p>{post.excerpt}</p>
              <p className="muted">
                {post.authorName} · {formatDay(post.publishedAt)}
              </p>
            </article>
          </li>
        ))}
      </ul>
      <h2>From the form room</h2>
      <div className="grid-3">
        {quotes.map((quote) => (
          <blockquote className="quote" key={quote.id}>
            <p>{quote.quote}</p>
            <footer className="muted">
              {quote.name}, {quote.role}
            </footer>
          </blockquote>
        ))}
      </div>
    </>
  );
}
