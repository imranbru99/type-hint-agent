import { prisma } from "@/lib/db";

export async function getSetting(key: string, fallback = "") {
  const row = await prisma.setting.findUnique({ where: { key } });
  return row?.value ?? fallback;
}

export async function typeEnabled() {
  return (await getSetting("typeEnabled", "true")) === "true";
}

export async function publicBrand() {
  const [companyName, supportEmail, deskName] = await Promise.all([
    getSetting("companyName", "Type Hint"),
    getSetting("supportEmail", "hello@typehint.test"),
    getSetting("deskName", "Copybook desk"),
  ]);
  return { companyName, supportEmail, deskName };
}
