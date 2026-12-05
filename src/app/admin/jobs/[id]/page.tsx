import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { QueryNote } from "@/components/notes";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "Job", description: "One TYPE_MATCH job on the Type Hint desk." };

export default async function JobPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  await requirePermission("jobs.read");
  const { id } = await params;
  const query = await searchParams;
  const job = await prisma.job.findUnique({ where: { id }, include: { createdBy: true } });
  if (!job) notFound();
  return (
    <>
      <p className="kicker">Job</p>
      <h1>{job.type}</h1>
      <QueryNote saved={query.saved} savedText="The job is queued." />
      <dl className="meta">
        <div><dt>Status</dt><dd>{job.status}</dd></div>
        <div><dt>Run at</dt><dd>{formatWhen(job.runAt)}</dd></div>
        <div><dt>Attempts to run</dt><dd>{job.attempts}</dd></div>
        <div><dt>Queued by</dt><dd>{job.createdBy?.email || "System"}</dd></div>
      </dl>
      <h2>Payload</h2>
      <p>{job.payload}</p>
      <h2>Result</h2>
      <p>{job.result || "No result yet."}</p>
      {job.lastError ? <p className="alert">{job.lastError}</p> : null}
      <p><a href="/admin/jobs">Back to jobs</a></p>
    </>
  );
}
