export const EXPECTED_LINE = "3 of 4.";

export const SEEDED_WORDS = [
  {
    spelling: "queue",
    respelling: "KYOO",
    gloss: "A line of people or tasks waiting their turn.",
  },
  {
    spelling: "colonel",
    respelling: "KER-nl",
    gloss: "A commissioned officer rank.",
  },
  {
    spelling: "choir",
    respelling: "KWY-er",
    gloss: "A group of singers.",
  },
  {
    spelling: "yacht",
    respelling: "YOT",
    gloss: "A sailing boat kept for pleasure.",
  },
  {
    spelling: "subtle",
    respelling: "SUT-l",
    gloss: "Fine, or not obvious at first look.",
  },
  {
    spelling: "island",
    respelling: "EYE-luhnd",
    gloss: "Land with water all around it.",
  },
  {
    spelling: "knight",
    respelling: "NYT",
    gloss: "A mounted soldier of medieval rank.",
  },
  {
    spelling: "psychology",
    respelling: "sy-KOL-uh-jee",
    gloss: "The study of mind and behaviour.",
  },
] as const;

export const SEEDED_TYPED = ["KYOO", "KYOO", "KYOO", "CUE"] as const;

export function respellingMatches(typed: string, stored: string) {
  return typed.trim().toLowerCase() === stored.trim().toLowerCase();
}

export function typeLine(matched: number, attempts: number) {
  const safeMatched = Math.max(0, Math.trunc(matched));
  const safeAttempts = Math.max(0, Math.trunc(attempts));
  return `${safeMatched} of ${safeAttempts}.`;
}

export function countAttempts(rows: Array<{ matched: boolean }>) {
  const attempts = rows.length;
  const matched = rows.filter((row) => row.matched).length;
  const missed = attempts - matched;
  return { matched, missed, attempts, line: typeLine(matched, attempts) };
}

export function readLine(value: FormDataEntryValue | null) {
  return String(value ?? "").replace(/\s+/g, " ").trim();
}

export function readableLine(value: string) {
  return value.length >= 2 && value.length <= 80 && /^[A-Za-z][A-Za-z' -]*$/.test(value);
}

export function resultLabel(matched: boolean) {
  return matched ? "Matched" : "Missed";
}
