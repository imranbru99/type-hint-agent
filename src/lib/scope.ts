import type { Prisma } from "@prisma/client";
import { can } from "@/lib/permissions";
import type { SessionUser } from "@/lib/types";

export function wordScope(user: SessionUser): Prisma.HintWordWhereInput {
  if (can(user, "words.read.all")) return {};
  return { ownerId: user.id };
}

export function attemptScope(user: SessionUser): Prisma.AttemptWhereInput {
  if (can(user, "words.read.all")) return {};
  return { word: { ownerId: user.id } };
}

export function filingScope(user: SessionUser): Prisma.FilingWhereInput {
  if (can(user, "words.read.all")) return {};
  return { word: { ownerId: user.id } };
}

export function canWriteWord(user: SessionUser, ownerId: string) {
  if (ownerId === user.id && (can(user, "words.write.own") || can(user, "words.write.all"))) return true;
  return can(user, "words.write.all");
}
