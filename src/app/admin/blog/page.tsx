import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { formatDay } from "@/lib/format";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "Journal desk", description: "Edit Type Hint journal posts." };

export default async function AdminBlogPage() {
  await requirePermission("blog.write");
  const posts = await prisma.blogPost.findMany({ orderBy: { updatedAt: "desc" } });
  return (
    <>
      <p className="kicker">Journal</p>
      <h1>Posts</h1>
      <p><a className="btn" href="/admin/blog/new">New post</a></p>
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr><th>Title</th><th>Slug</th><th>State</th><th>Updated</th></tr>
          </thead>
          <tbody>
            {posts.map((post) => (
              <tr key={post.id}>
                <td><a href={`/admin/blog/${post.id}`}>{post.title}</a></td>
                <td>{post.slug}</td>
                <td>{post.published ? "Published" : "Draft"}</td>
                <td>{formatDay(post.updatedAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
