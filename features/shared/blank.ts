import type { BlankToken } from "@/data/types";
import type { BlankResult } from "../practice-session/types";

export function getMissingPart(blank: BlankToken): string {
  return blank.word.slice(blank.prefix.length);
}

export function gradeBlank(blank: BlankToken, typedMissing: string): BlankResult {
  const expectedMissing = getMissingPart(blank);
  const normalized = typedMissing.toLowerCase();
  return {
    word: blank.word,
    prefix: blank.prefix,
    expectedMissing,
    typedMissing: normalized,
    correct: normalized === expectedMissing.toLowerCase(),
  };
}

export function formatTypedAnswer(prefix: string, typedMissing: string): string {
  if (!typedMissing.trim()) return `${prefix}${"_".repeat(typedMissing.length || 1)}`;
  return `${prefix}${typedMissing.replace(/ /g, "_")}`;
}

