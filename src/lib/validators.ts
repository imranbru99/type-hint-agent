export function cleanEmail(value: FormDataEntryValue | null) {
  return String(value || "").trim().toLowerCase();
}

export function validEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 160;
}

export function cleanText(value: FormDataEntryValue | null, max: number) {
  return String(value || "").trim().slice(0, max);
}

export function slugify(value: string) {
  const slug = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
  return slug || "note";
}

export function safeNext(value: FormDataEntryValue | string | null) {
  const text = typeof value === "string" ? value : "";
  if (!text.startsWith("/") || text.startsWith("//") || text.includes("\\") || text.includes("://")) {
    return "/dashboard";
  }
  return text;
}

export function localPath(value: string) {
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("..") || value.includes("\\")) return "";
  if (value.length > 160) return "";
  return value;
}
