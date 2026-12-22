import type { FillInTheBlankItem } from "@/data/types";
import type { BlankResult } from "../practice-session/types";
import { gradeBlank } from "../shared/blank";

export function splitFibSentence(item: FillInTheBlankItem): [string, string] {
  const marker = "{{blank}}";
  const idx = item.sentence.indexOf(marker);
  if (idx === -1) return [item.sentence, ""];
  return [item.sentence.slice(0, idx), item.sentence.slice(idx + marker.length)];
}

export function gradeFibItem(
  item: FillInTheBlankItem,
  typedMissing: string
): BlankResult[] {
  return [gradeBlank(item.blank, typedMissing)];
}
