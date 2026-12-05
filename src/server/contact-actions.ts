"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import type { FormState } from "@/lib/types";
import { cleanEmail, cleanText, validEmail } from "@/lib/validators";
import { getSessionUser } from "@/server/session";

export async function sendMessage(_prev: FormState, formData: FormData): Promise<FormState> {
  const name = cleanText(formData.get("name"), 80);
  const email = cleanEmail(formData.get("email"));
  const subject = cleanText(formData.get("subject"), 140);
  const message = String(formData.get("message") || "").trim();
  if (name.length < 2) return { error: "Enter your name." };
  if (!validEmail(email)) return { error: "Enter a valid email." };
  if (subject.length < 3) return { error: "Enter a subject." };
  if (message.length < 8 || message.length > 4000) return { error: "Write a message between 8 and 4000 characters." };

  const session = await getSessionUser();
  await prisma.contactMessage.create({
    data: { name, email, subject, message, userId: session?.id },
  });
  redirect("/contact?saved=1");
}
