export function formatWhen(value: Date | null | undefined) {
  if (!value) return "Not filed yet";
  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  }).format(value);
}

export function formatDay(value: Date) {
  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeZone: "UTC",
  }).format(value);
}

export function paragraphs(content: string) {
  return content
    .split(/\n\n+/)
    .map((part) => part.trim())
    .filter(Boolean);
}
