import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "Messages", description: "Contact messages stored on the Type Hint desk." };

export default async function ContactsPage() {
  await requirePermission("messages.read");
  const messages = await prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <>
      <p className="kicker">Messages</p>
      <h1>Contact form</h1>
      <p>The site stores the message. It does not send email.</p>
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr><th>When</th><th>From</th><th>Subject</th></tr>
          </thead>
          <tbody>
            {messages.map((message) => (
              <tr key={message.id}>
                <td>{formatWhen(message.createdAt)}</td>
                <td>{message.name}</td>
                <td><a href={`/admin/contacts/${message.id}`}>{message.subject}</a></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
