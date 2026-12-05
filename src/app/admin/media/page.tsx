import type { Metadata } from "next";
import { QueryNote } from "@/components/notes";
import { StateForm } from "@/components/forms";
import { prisma } from "@/lib/db";
import { deleteMedia, saveMedia } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "Marks", description: "Register a local mark path. Type Hint does not upload files." };

export default async function MediaPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  await requirePermission("content.write");
  const query = await searchParams;
  const assets = await prisma.mediaAsset.findMany({ orderBy: { name: "asc" } });
  return (
    <>
      <p className="kicker">Marks</p>
      <h1>Local mark register</h1>
      <QueryNote saved={query.saved} savedText="Mark register updated." />
      <p>Enter a path that already lives on this site, such as /marks/two-rules.svg. There is no file upload.</p>
      <StateForm action={saveMedia} submit="Register mark">
        <label htmlFor="name">Name<input id="name" name="name" required /></label>
        <label htmlFor="path">Path<input id="path" name="path" placeholder="/marks/two-rules.svg" required /></label>
        <label htmlFor="mime">Mime<input id="mime" name="mime" defaultValue="image/svg+xml" required /></label>
        <label htmlFor="note">Note<input id="note" name="note" /></label>
      </StateForm>
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr><th>Name</th><th>Path</th><th>Mime</th><th></th></tr>
          </thead>
          <tbody>
            {assets.map((asset) => (
              <tr key={asset.id}>
                <td>{asset.name}<br /><span className="muted">{asset.note}</span></td>
                <td><a href={asset.path}>{asset.path}</a></td>
                <td>{asset.mime}</td>
                <td>
                  <form action={deleteMedia}>
                    <input type="hidden" name="id" value={asset.id} />
                    <button className="btn btn-quiet" type="submit">Remove</button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
