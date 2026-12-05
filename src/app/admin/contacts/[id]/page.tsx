import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "Message", description: "One contact message stored on Type Hint." };

export default async function ContactDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission("messages.read");
  const { id } = await params;
  const message = await prisma.contactMessage.findUnique({ where: { id } });
  if (!message) notFound();
  return (
    <article className="prose">
      <p className="kicker">{formatWhen(message.createdAt)}</p>
      <h1>{message.subject}</h1>
      <p>
        {message.name} · {message.email}
      </p>
      {message.message.split("\n").map((line) => (
        <p key={line}>{line}</p>
      ))}
      <p className="muted">Reply from your own mail program. This desk does not send the reply.</p>
      <p><a href="/admin/contacts">All messages</a></p>
    </article>
  );
}
