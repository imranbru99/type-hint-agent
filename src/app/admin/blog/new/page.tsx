import type { Metadata } from "next";
import { StateForm } from "@/components/forms";
import { savePost } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "New post", description: "Write a Type Hint journal post." };

export default async function NewPostPage() {
  const actor = await requirePermission("blog.write");
  return (
    <>
      <p className="kicker">Journal</p>
      <h1>New post</h1>
      <StateForm action={savePost} submit="Save post">
        <label htmlFor="title">Title<input id="title" name="title" required /></label>
        <label htmlFor="slug">Slug<input id="slug" name="slug" placeholder="optional-slug" /></label>
        <label htmlFor="excerpt">Excerpt<textarea id="excerpt" name="excerpt" required /></label>
        <label htmlFor="content">Post<textarea id="content" name="content" required /></label>
        <label htmlFor="authorName">Author<input id="authorName" name="authorName" defaultValue={actor.name} required /></label>
        <label className="check" htmlFor="published">
          <input id="published" name="published" type="checkbox" />
          <span>Published</span>
        </label>
      </StateForm>
    </>
  );
}
