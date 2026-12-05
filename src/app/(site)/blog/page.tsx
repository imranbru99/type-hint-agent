import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { formatDay } from "@/lib/format";

export const metadata: Metadata = {
  title: "Journal",
  description: "Notes from the Type Hint desk on respellings, the filed line, and silent letters.",
};

export default async function BlogPage() {
  const posts = await prisma.blogPost.findMany({
    where: { published: true },
    orderBy: { publishedAt: "desc" },
  });
  return (
    <article>
      <p className="kicker">Journal</p>
      <h1>Notes from the copybook</h1>
      <p>Published posts only. Drafts stay on the admin desk until an editor turns them on.</p>
      {posts.length === 0 ? <p>No published notes yet.</p> : null}
      <ul className="stack">
        {posts.map((post) => (
          <li key={post.id}>
            <article>
              <h2>
                <a href={`/blog/${post.slug}`}>{post.title}</a>
              </h2>
              <p>{post.excerpt}</p>
              <p className="muted">
                {post.authorName} · {formatDay(post.publishedAt)}
              </p>
            </article>
          </li>
        ))}
      </ul>
    </article>
  );
}
