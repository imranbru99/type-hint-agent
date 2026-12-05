import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { EXPECTED_LINE } from "@/lib/respell";
import { typeEnabled } from "@/lib/settings";
import { processJobs } from "@/server/admin-actions";
import { requireStaffDesk } from "@/server/session";

export const metadata: Metadata = {
  title: "Admin",
  description: "Type Hint overview: words, attempts, the typeEnabled flag, and the job button.",
};

export default async function AdminHomePage() {
  await requireStaffDesk();
  const [words, attempts, matched, users, pending, enabled, queue] = await Promise.all([
    prisma.hintWord.count(),
    prisma.attempt.count(),
    prisma.attempt.count({ where: { matched: true } }),
    prisma.user.count(),
    prisma.job.count({ where: { status: "pending" } }),
    typeEnabled(),
    prisma.hintWord.findFirst({ where: { spelling: "queue", respelling: "KYOO" }, orderBy: { createdAt: "asc" } }),
  ]);
  return (
    <>
      <p className="kicker">Admin</p>
      <h1>Copybook overview</h1>
      <p>
        typeEnabled is {enabled ? "on" : "off"}. The house word queue currently files {queue?.filing || "nothing yet"}. A fresh seed files {EXPECTED_LINE}
      </p>
      <dl className="meta">
        <div>
          <dt>Words</dt>
          <dd>{words}</dd>
        </div>
        <div>
          <dt>Attempts</dt>
          <dd>
            {matched} matched of {attempts}
          </dd>
        </div>
        <div>
          <dt>Accounts</dt>
          <dd>{users}</dd>
        </div>
        <div>
          <dt>Pending jobs</dt>
          <dd>{pending}</dd>
        </div>
      </dl>
      <form action={processJobs}>
        <button className="btn" type="submit">
          Run due jobs
        </button>
      </form>
      <h2>Desks</h2>
      <ul>
        <li><a href="/admin/words">Words</a> and <a href="/admin/words/new">a new word</a></li>
        <li><a href="/admin/attempts">Attempts</a> and <a href="/admin/filings">filings</a></li>
        <li><a href="/admin/users">Accounts</a>, <a href="/admin/roles">roles</a>, and <a href="/admin/permissions">permissions</a></li>
        <li><a href="/admin/jobs">Jobs</a></li>
        <li><a href="/admin/blog">Journal</a>, <a href="/admin/contacts">messages</a>, <a href="/admin/notifications">notices</a></li>
        <li><a href="/admin/testimonials">Quotes</a>, <a href="/admin/pricing">prices</a>, <a href="/admin/media">marks</a></li>
        <li><a href="/admin/settings">Settings</a>, <a href="/admin/audit">audit</a>, <a href="/admin/export">CSV</a></li>
      </ul>
    </>
  );
}
