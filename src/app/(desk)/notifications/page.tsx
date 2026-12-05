import type { Metadata } from "next";
import { QueryNote } from "@/components/notes";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { markAllNotificationsRead, markNotificationRead } from "@/server/account-actions";
import { requireUser } from "@/server/session";

export const metadata: Metadata = {
  title: "Notices",
  description: "Filing notices on your Type Hint account.",
};

export default async function NotificationsPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const user = await requireUser();
  const query = await searchParams;
  const notes = await prisma.notification.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  return (
    <>
      <p className="kicker">Notices</p>
      <h1>Lines sent to this account</h1>
      <QueryNote saved={query.saved} savedText="Notices updated." />
      <p>TYPE_MATCH writes a notice when the word owner wants one. The title is the spelling. The body is the filed line.</p>
      {notes.some((note) => !note.read) ? (
        <form action={markAllNotificationsRead}>
          <button className="btn btn-quiet" type="submit">
            Mark all read
          </button>
        </form>
      ) : null}
      {notes.length === 0 ? <p>No notices yet.</p> : null}
      <ul className="stack">
        {notes.map((note) => (
          <li className="panel" key={note.id}>
            <h2>{note.title}</h2>
            <p>{note.body}</p>
            <p className="muted">
              {formatWhen(note.createdAt)} · {note.read ? "Read" : "Unread"}
            </p>
            {note.read ? null : (
              <form action={markNotificationRead}>
                <input type="hidden" name="id" value={note.id} />
                <button className="btn btn-quiet" type="submit">
                  Mark read
                </button>
              </form>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}
