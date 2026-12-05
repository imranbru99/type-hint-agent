import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "All notices", description: "Filing notices across Type Hint accounts." };

export default async function AdminNotificationsPage() {
  await requirePermission("notifications.read");
  const notes = await prisma.notification.findMany({
    include: { user: true },
    orderBy: { createdAt: "desc" },
    take: 200,
  });
  return (
    <>
      <p className="kicker">Notices</p>
      <h1>Notices across accounts</h1>
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr><th>When</th><th>Account</th><th>Title</th><th>Body</th><th>Read</th></tr>
          </thead>
          <tbody>
            {notes.map((note) => (
              <tr key={note.id}>
                <td>{formatWhen(note.createdAt)}</td>
                <td>{note.user.email}</td>
                <td>{note.title}</td>
                <td>{note.body}</td>
                <td>{note.read ? "Yes" : "No"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
