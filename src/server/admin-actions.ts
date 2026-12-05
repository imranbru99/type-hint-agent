"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { enqueueTypeMatch, processDueJobs } from "@/lib/jobs";
import type { FormState } from "@/lib/types";
import { cleanEmail, cleanText, localPath, slugify, validEmail } from "@/lib/validators";
import { requirePermission, requireUser } from "@/server/session";

function bounce(path: string): never {
  redirect(path);
}

export async function saveUser(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requirePermission("users.write");
  const id = String(formData.get("id") || "");
  const name = cleanText(formData.get("name"), 80);
  const email = cleanEmail(formData.get("email"));
  const phone = cleanText(formData.get("phone"), 40);
  const address = cleanText(formData.get("address"), 160);
  const requestedRoleId = String(formData.get("roleId") || "");
  const active = formData.get("active") === "on";
  const notifyOnMatch = formData.get("notifyOnMatch") === "on";
  const password = String(formData.get("password") || "");

  if (name.length < 2) return { error: "Enter a name." };
  if (!validEmail(email)) return { error: "Enter a valid email." };
  if (password && (password.length < 8 || password.length > 72)) {
    return { error: "Use a password of 8 to 72 characters." };
  }

  const roles = await prisma.role.findMany();
  const roleIds = new Set(roles.map((role) => role.id));
  const userRole = roles.find((role) => role.name === "USER");

  if (id) {
    const existing = await prisma.user.findUnique({ where: { id }, include: { role: true } });
    if (!existing) return { error: "That account is not on the desk." };
    if (actor.role !== "ADMIN" && existing.role.name === "ADMIN") redirect("/forbidden");

    let roleId = existing.roleId;
    if (requestedRoleId && requestedRoleId !== existing.roleId) {
      if (actor.role !== "ADMIN") redirect("/forbidden");
      if (!roleIds.has(requestedRoleId)) return { error: "Choose a role." };
      roleId = requestedRoleId;
    }

    const nextRole = roles.find((role) => role.id === roleId);
    if (existing.role.name === "ADMIN" && (nextRole?.name !== "ADMIN" || !active)) {
      const admins = await prisma.user.count({
        where: { role: { name: "ADMIN" }, active: true, NOT: { id } },
      });
      if (admins < 1) return { error: "Keep at least one active admin." };
    }

    const clash = await prisma.user.findFirst({ where: { email, NOT: { id } } });
    if (clash) return { error: "That email is already in use." };

    await prisma.user.update({
      where: { id },
      data: {
        name,
        email,
        phone,
        address,
        active,
        notifyOnMatch,
        roleId,
        ...(password ? { passwordHash: await bcrypt.hash(password, 10) } : {}),
      },
    });
    await writeAudit(actor.id, "user.update", "User", id, `Updated ${email}.`);
    revalidatePath("/admin/users");
    bounce(`/admin/users/${id}?saved=1`);
  }

  if (password.length < 8 || password.length > 72) return { error: "Set a password of 8 to 72 characters." };
  let roleId = userRole?.id || "";
  if (actor.role === "ADMIN") {
    if (!requestedRoleId || !roleIds.has(requestedRoleId)) return { error: "Choose a role." };
    roleId = requestedRoleId;
  } else if (requestedRoleId && userRole && requestedRoleId !== userRole.id) {
    redirect("/forbidden");
  }
  if (!roleId) return { error: "The learner role is missing." };
  const clash = await prisma.user.findUnique({ where: { email } });
  if (clash) return { error: "That email is already in use." };

  const created = await prisma.user.create({
    data: {
      name,
      email,
      phone,
      address,
      active,
      notifyOnMatch,
      roleId,
      passwordHash: await bcrypt.hash(password, 10),
    },
  });
  await writeAudit(actor.id, "user.create", "User", created.id, `Created ${email}.`);
  revalidatePath("/admin/users");
  bounce(`/admin/users/${created.id}?saved=1`);
}

export async function deleteUser(formData: FormData) {
  const actor = await requireUser();
  if (actor.role !== "ADMIN") redirect("/forbidden");
  const id = String(formData.get("id") || "");
  if (formData.get("confirm") !== "on") redirect(`/admin/users/${id}?error=confirm`);
  if (actor.id === id) redirect(`/admin/users/${id}?error=self`);
  const target = await prisma.user.findUnique({ where: { id }, include: { role: true } });
  if (!target) redirect("/admin/users");
  if (target.role.name === "ADMIN") {
    const admins = await prisma.user.count({ where: { role: { name: "ADMIN" }, active: true } });
    if (admins <= 1) redirect(`/admin/users/${id}?error=last-admin`);
  }
  await prisma.user.delete({ where: { id } });
  await writeAudit(actor.id, "user.delete", "User", id, `Deleted ${target.email}.`);
  revalidatePath("/admin/users");
  redirect("/admin/users?saved=1");
}

export async function saveRole(formData: FormData) {
  const actor = await requireUser();
  if (actor.role !== "ADMIN") redirect("/forbidden");
  const id = String(formData.get("id") || "");
  const description = cleanText(formData.get("description"), 400);
  const permissionIds = formData.getAll("permissionId").map((value) => String(value));
  const role = await prisma.role.findUnique({ where: { id } });
  if (!role) redirect("/admin/roles");
  if (description.length < 8) redirect(`/admin/roles/${id}?error=description`);

  const permissions = await prisma.permission.findMany({ where: { id: { in: permissionIds } } });
  await prisma.rolePermission.deleteMany({ where: { roleId: id } });
  if (permissions.length) {
    await prisma.rolePermission.createMany({
      data: permissions.map((permission) => ({ roleId: id, permissionId: permission.id })),
    });
  }
  await prisma.role.update({ where: { id }, data: { description } });
  await writeAudit(actor.id, "role.update", "Role", id, `Updated ${role.name} permissions (${permissions.length}).`);
  revalidatePath(`/admin/roles/${id}`);
  revalidatePath("/admin/roles");
  redirect(`/admin/roles/${id}?saved=1`);
}

export async function saveSettings(formData: FormData) {
  const actor = await requirePermission("settings.write");
  const companyName = cleanText(formData.get("companyName"), 80) || "Type Hint";
  const supportEmail = cleanEmail(formData.get("supportEmail")) || "hello@typehint.test";
  const deskName = cleanText(formData.get("deskName"), 80) || "Copybook desk";
  const enabled = formData.get("typeEnabled") === "on" ? "true" : "false";
  if (!validEmail(supportEmail)) redirect("/admin/settings?error=email");
  const entries: Array<[string, string]> = [
    ["companyName", companyName],
    ["supportEmail", supportEmail],
    ["deskName", deskName],
    ["typeEnabled", enabled],
  ];
  for (const [key, value] of entries) {
    await prisma.setting.upsert({
      where: { key },
      update: { value },
      create: { key, value },
    });
  }
  await writeAudit(actor.id, "settings.update", "Setting", null, `typeEnabled=${enabled}.`);
  revalidatePath("/");
  revalidatePath("/admin/settings");
  revalidatePath("/dashboard");
  redirect("/admin/settings?saved=1");
}

export async function enqueueTypeJob(formData: FormData) {
  const actor = await requirePermission("jobs.process");
  const wordId = String(formData.get("wordId") || "").trim();
  if (formData.get("scope") === "one" && wordId.length < 8) redirect("/admin/jobs?error=word");
  if (wordId) {
    const word = await prisma.hintWord.findUnique({ where: { id: wordId } });
    if (!word) redirect("/admin/jobs?error=word");
  }
  const job = await enqueueTypeMatch(wordId || undefined, actor.id);
  await writeAudit(
    actor.id,
    "job.enqueue",
    "Job",
    job?.id ?? null,
    wordId ? "TYPE_MATCH for one word." : "TYPE_MATCH for every open word.",
  );
  revalidatePath("/admin/jobs");
  redirect(job ? `/admin/jobs/${job.id}?saved=1` : "/admin/jobs?saved=queued");
}

export async function processJobs() {
  const actor = await requirePermission("jobs.process");
  const summary = await processDueJobs();
  await writeAudit(
    actor.id,
    "job.process",
    "Job",
    null,
    `Processed ${summary.processed}. Completed ${summary.completed}. Failed ${summary.failed}.`,
  );
  revalidatePath("/admin/jobs");
  revalidatePath("/notifications");
  revalidatePath("/words");
  revalidatePath("/filings");
  revalidatePath("/dashboard");
  redirect(`/admin/jobs?saved=1&processed=${summary.processed}&completed=${summary.completed}&failed=${summary.failed}`);
}

export async function savePost(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requirePermission("blog.write");
  const id = String(formData.get("id") || "");
  const title = cleanText(formData.get("title"), 140);
  const excerpt = cleanText(formData.get("excerpt"), 280);
  const content = String(formData.get("content") || "").trim();
  const authorName = cleanText(formData.get("authorName"), 80);
  const published = formData.get("published") === "on";
  const slugInput = String(formData.get("slug") || "");
  const slug = slugify(slugInput || title);
  if (title.length < 4) return { error: "Enter a title." };
  if (excerpt.length < 12) return { error: "Enter an excerpt." };
  if (content.length < 40) return { error: "Write the post." };
  if (content.length > 20000) return { error: "The post is too long for this desk." };
  if (authorName.length < 2) return { error: "Enter the author name." };

  const clash = await prisma.blogPost.findFirst({ where: { slug, NOT: id ? { id } : undefined } });
  if (clash) return { error: "That slug is already used." };

  if (id) {
    const existing = await prisma.blogPost.findUnique({ where: { id } });
    if (!existing) return { error: "That post is not on the desk." };
    await prisma.blogPost.update({
      where: { id },
      data: {
        title,
        excerpt,
        content,
        authorName,
        published,
        slug,
        publishedAt: published && !existing.published ? new Date() : existing.publishedAt,
      },
    });
    await writeAudit(actor.id, "blog.update", "BlogPost", id, `Updated ${slug}.`);
    revalidatePath("/blog");
    revalidatePath(`/blog/${slug}`);
    redirect(`/admin/blog/${id}?saved=1`);
  }

  const created = await prisma.blogPost.create({
    data: { title, excerpt, content, authorName, published, slug },
  });
  await writeAudit(actor.id, "blog.create", "BlogPost", created.id, `Created ${slug}.`);
  revalidatePath("/blog");
  redirect(`/admin/blog/${created.id}?saved=1`);
}

export async function saveTestimonial(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requirePermission("content.write");
  const id = String(formData.get("id") || "");
  const name = cleanText(formData.get("name"), 80);
  const role = cleanText(formData.get("role"), 80);
  const quote = String(formData.get("quote") || "").trim();
  const sortOrder = Number(formData.get("sortOrder") || 0);
  const published = formData.get("published") === "on";
  if (name.length < 2) return { error: "Enter a name." };
  if (role.length < 2) return { error: "Enter a role." };
  if (quote.length < 12 || quote.length > 600) return { error: "Enter a quote of 12 to 600 characters." };
  if (!Number.isFinite(sortOrder)) return { error: "Enter a sort number." };

  if (id) {
    await prisma.testimonial.update({
      where: { id },
      data: { name, role, quote, published, sortOrder: Math.round(sortOrder) },
    });
    await writeAudit(actor.id, "testimonial.update", "Testimonial", id, `Updated quote by ${name}.`);
  } else {
    const created = await prisma.testimonial.create({
      data: { name, role, quote, published, sortOrder: Math.round(sortOrder) },
    });
    await writeAudit(actor.id, "testimonial.create", "Testimonial", created.id, `Added quote by ${name}.`);
  }
  revalidatePath("/");
  redirect("/admin/testimonials?saved=1");
}

export async function deleteTestimonial(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = String(formData.get("id") || "");
  await prisma.testimonial.delete({ where: { id } });
  await writeAudit(actor.id, "testimonial.delete", "Testimonial", id, "Removed a quote.");
  revalidatePath("/");
  redirect("/admin/testimonials?saved=1");
}

export async function savePlan(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requirePermission("content.write");
  const id = String(formData.get("id") || "");
  const name = cleanText(formData.get("name"), 80);
  const price = cleanText(formData.get("price"), 40);
  const period = cleanText(formData.get("period"), 40);
  const description = cleanText(formData.get("description"), 280);
  const features = String(formData.get("features") || "").trim();
  const sortOrder = Number(formData.get("sortOrder") || 0);
  const highlighted = formData.get("highlighted") === "on";
  if (name.length < 2 || price.length < 1 || period.length < 2 || description.length < 8) {
    return { error: "Fill in the plan name, price, period, and description." };
  }
  if (features.length < 4 || features.length > 2000) return { error: "List the features, one per line." };

  const data = { name, price, period, description, features, highlighted, sortOrder: Math.round(sortOrder) || 0 };
  if (id) {
    await prisma.pricingPlan.update({ where: { id }, data });
    await writeAudit(actor.id, "plan.update", "PricingPlan", id, `Updated ${name}.`);
  } else {
    const created = await prisma.pricingPlan.create({ data });
    await writeAudit(actor.id, "plan.create", "PricingPlan", created.id, `Added ${name}.`);
  }
  revalidatePath("/pricing");
  redirect("/admin/pricing?saved=1");
}

export async function saveMedia(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requirePermission("content.write");
  const id = String(formData.get("id") || "");
  const name = cleanText(formData.get("name"), 80);
  const path = localPath(cleanText(formData.get("path"), 160));
  const mime = cleanText(formData.get("mime"), 80);
  const note = cleanText(formData.get("note"), 280);
  if (name.length < 2) return { error: "Enter a name." };
  if (!path) return { error: "Enter a local path such as /marks/two-rules.svg." };
  if (!mime.includes("/")) return { error: "Enter a mime type such as image/svg+xml." };

  if (id) {
    await prisma.mediaAsset.update({ where: { id }, data: { name, path, mime, note } });
    await writeAudit(actor.id, "media.update", "MediaAsset", id, `Updated ${name}.`);
  } else {
    const created = await prisma.mediaAsset.create({ data: { name, path, mime, note } });
    await writeAudit(actor.id, "media.create", "MediaAsset", created.id, `Registered ${name}.`);
  }
  redirect("/admin/media?saved=1");
}

export async function deleteMedia(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = String(formData.get("id") || "");
  await prisma.mediaAsset.delete({ where: { id } });
  await writeAudit(actor.id, "media.delete", "MediaAsset", id, "Removed a mark from the register.");
  redirect("/admin/media?saved=1");
}
