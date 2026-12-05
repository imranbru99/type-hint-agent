import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { QueryNote } from "@/components/notes";
import { StateForm } from "@/components/forms";
import { prisma } from "@/lib/db";
import { savePost } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "Edit post", description: "Edit a Type Hint journal post." };

export default async function EditPostPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  await requirePermission("blog.write");
  const { id } = await params;
  const query = await searchParams;
  const post = await prisma.blogPost.findUnique({ where: { id } });
  if (!post) notFound();
  return (
    <>
      <p className="kicker">{post.published ? "Published" : "Draft"}</p>
      <h1>Edit post</h1>
      <QueryNote saved={query.saved} savedText="Post saved." />
      {post.published ? <p><a href={`/blog/${post.slug}`}>View on the public journal</a></p> : null}
      <StateForm action={savePost} submit="Save post">
        <input type="hidden" name="id" value={post.id} />
        <label htmlFor="title">Title<input id="title" name="title" defaultValue={post.title} required /></label>
        <label htmlFor="slug">Slug<input id="slug" name="slug" defaultValue={post.slug} required /></label>
        <label htmlFor="excerpt">Excerpt<textarea id="excerpt" name="excerpt" defaultValue={post.excerpt} required /></label>
        <label htmlFor="content">Post<textarea id="content" name="content" defaultValue={post.content} required /></label>
        <label htmlFor="authorName">Author<input id="authorName" name="authorName" defaultValue={post.authorName} required /></label>
        <label className="check" htmlFor="published">
          <input id="published" name="published" type="checkbox" defaultChecked={post.published} />
          <span>Published</span>
        </label>
      </StateForm>
    </>
  );
}
