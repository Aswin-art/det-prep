import type { BlankToken, ReadAndCompleteItem } from "@/data/types";
import type { BlankResult } from "../practice-session/types";
import { gradeBlank } from "../shared/blank";

export type IndexedRacPart =
  | { kind: "text"; text: string }
  | { kind: "blank"; blank: BlankToken; blankIndex: number };

export function indexRacParts(item: ReadAndCompleteItem): IndexedRacPart[] {
  const result: IndexedRacPart[] = [];
  let blankIndex = 0;
  for (const part of item.parts) {
    if (typeof part === "string") {
      result.push({ kind: "text", text: part });
    } else {
      result.push({ kind: "blank", blank: part, blankIndex });
      blankIndex += 1;
    }
  }
  return result;
}

export function getRacBlanks(item: ReadAndCompleteItem): BlankToken[] {
  const blanks: BlankToken[] = [];
  for (const part of item.parts) {
    if (typeof part !== "string") blanks.push(part);
  }
  return blanks;
}

export function gradeRacItem(
  item: ReadAndCompleteItem,
  answers: readonly string[]
): BlankResult[] {
  return getRacBlanks(item).map((blank, idx) =>
    gradeBlank(blank, answers[idx] ?? "")
  );
}
