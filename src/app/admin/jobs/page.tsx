import type { Metadata } from "next";
import { QueryNote } from "@/components/notes";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { enqueueTypeJob, processJobs } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "Jobs", description: "Queue and run TYPE_MATCH on the Type Hint desk." };

export default async function JobsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string; processed?: string; completed?: string; failed?: string }>;
}) {
  await requirePermission("jobs.read");
  const query = await searchParams;
  const jobs = await prisma.job.findMany({ orderBy: { createdAt: "desc" }, take: 40, include: { createdBy: true } });
  const savedText =
    query.saved === "queued"
      ? "That pass is already waiting."
      : `Processed ${query.processed || "0"}. Completed ${query.completed || "0"}. Failed ${query.failed || "0"}.`;
  return (
    <>
      <p className="kicker">Jobs</p>
      <h1>TYPE_MATCH</h1>
      <QueryNote saved={query.saved} error={query.error} savedText={savedText} errors={{ word: "Choose a real word id." }} />
      <p>The same queue runs from this button and from npm run jobs. typeEnabled decides whether a pass writes filing lines.</p>
      <div className="actions">
        <form action={processJobs}>
          <button className="btn" type="submit">Run due jobs</button>
        </form>
        <form action={enqueueTypeJob}>
          <input type="hidden" name="scope" value="all" />
          <button className="btn btn-quiet" type="submit">Queue every open word</button>
        </form>
      </div>
      <form action={enqueueTypeJob} className="stack-form">
        <input type="hidden" name="scope" value="one" />
        <label htmlFor="wordId">
          One word id
          <input id="wordId" name="wordId" />
        </label>
        <button className="btn btn-quiet" type="submit">Queue that word</button>
      </form>
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr><th>When</th><th>Type</th><th>Status</th><th>By</th><th>Result</th></tr>
          </thead>
          <tbody>
            {jobs.map((job) => (
              <tr key={job.id}>
                <td><a href={`/admin/jobs/${job.id}`}>{formatWhen(job.createdAt)}</a></td>
                <td>{job.type}</td>
                <td>{job.status}</td>
                <td>{job.createdBy?.email || "System"}</td>
                <td>{job.result || job.lastError}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
