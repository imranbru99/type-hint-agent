"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import type { FormState } from "@/lib/types";
import { cleanText } from "@/lib/validators";
import { requireUser } from "@/server/session";

export async function saveProfile(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const name = cleanText(formData.get("name"), 80);
  const phone = cleanText(formData.get("phone"), 40);
  const address = cleanText(formData.get("address"), 160);
  if (name.length < 2) return { error: "Enter the name you want on the account." };
  await prisma.user.update({ where: { id: user.id }, data: { name, phone, address } });
  await writeAudit(user.id, "profile.update", "User", user.id, "Updated profile details.");
  redirect("/profile?saved=1");
}

export async function saveDeskSettings(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const notifyOnMatch = formData.get("notifyOnMatch") === "on";
  const current = String(formData.get("currentPassword") || "");
  const next = String(formData.get("nextPassword") || "");
  const data: { notifyOnMatch: boolean; passwordHash?: string } = { notifyOnMatch };

  if (next || current) {
    if (next.length < 8 || next.length > 72) return { error: "Use a new password of 8 to 72 characters." };
    const row = await prisma.user.findUnique({ where: { id: user.id } });
    if (!row) return { error: "That account is not available." };
    const match = await bcrypt.compare(current, row.passwordHash);
    if (!match) return { error: "The current password does not match." };
    data.passwordHash = await bcrypt.hash(next, 10);
  }

  await prisma.user.update({ where: { id: user.id }, data });
  await writeAudit(user.id, "settings.update", "User", user.id, `notifyOnMatch=${notifyOnMatch}.`);
  redirect("/settings?saved=1");
}

export async function markNotificationRead(formData: FormData) {
  const user = await requireUser();
  const id = String(formData.get("id") || "");
  const note = await prisma.notification.findUnique({ where: { id } });
  if (!note || note.userId !== user.id) redirect("/forbidden");
  await prisma.notification.update({ where: { id }, data: { read: true } });
  redirect("/notifications?saved=1");
}

export async function markAllNotificationsRead() {
  const user = await requireUser();
  await prisma.notification.updateMany({ where: { userId: user.id, read: false }, data: { read: true } });
  redirect("/notifications?saved=1");
}
