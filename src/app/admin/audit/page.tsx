import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "Audit", description: "The Type Hint audit trail. Spellings are not copied into it." };

export default async function AuditPage() {
  await requirePermission("audit.read");
  const logs = await prisma.auditLog.findMany({
    include: { actor: true },
    orderBy: { createdAt: "desc" },
    take: 150,
  });
  return (
    <>
      <p className="kicker">Audit</p>
      <h1>What changed</h1>
      <p>The trail names the action. It does not copy a spelling, a respelling, or the letters someone typed.</p>
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr><th>When</th><th>Actor</th><th>Action</th><th>Detail</th></tr>
          </thead>
          <tbody>
            {logs.map((log) => (
              <tr key={log.id}>
                <td>{formatWhen(log.createdAt)}</td>
                <td>{log.actor?.email || "System"}</td>
                <td>{log.action}</td>
                <td>{log.detail}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
