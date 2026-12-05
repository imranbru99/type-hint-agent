import type { Metadata } from "next";
import { QueryNote } from "@/components/notes";
import { StateForm } from "@/components/forms";
import { prisma } from "@/lib/db";
import { deleteTestimonial, saveTestimonial } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "Quotes", description: "Quotes shown on the Type Hint home page." };

export default async function TestimonialsPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  await requirePermission("content.write");
  const query = await searchParams;
  const quotes = await prisma.testimonial.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <>
      <p className="kicker">Quotes</p>
      <h1>Home page quotes</h1>
      <QueryNote saved={query.saved} savedText="Quotes updated." />
      <StateForm action={saveTestimonial} submit="Add quote">
        <label htmlFor="name">Name<input id="name" name="name" required /></label>
        <label htmlFor="role">Role<input id="role" name="role" required /></label>
        <label htmlFor="quote">Quote<textarea id="quote" name="quote" required /></label>
        <label htmlFor="sortOrder">Sort<input id="sortOrder" name="sortOrder" type="number" defaultValue={quotes.length} /></label>
        <label className="check" htmlFor="published"><input id="published" name="published" type="checkbox" defaultChecked /><span>Published</span></label>
      </StateForm>
      {quotes.map((quote) => (
        <form action={deleteTestimonial} key={quote.id} className="panel">
          <p>{quote.quote}</p>
          <p className="muted">{quote.name}, {quote.role} · {quote.published ? "Published" : "Hidden"}</p>
          <input type="hidden" name="id" value={quote.id} />
          <button className="btn btn-quiet" type="submit">Remove</button>
        </form>
      ))}
    </>
  );
}
