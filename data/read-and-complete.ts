import easyRaw from "./read-and-complete/easy.json";
import mediumRaw from "./read-and-complete/medium.json";
import hardRaw from "./read-and-complete/hard.json";
import type { Difficulty, ReadAndCompleteItem } from "./types";

export const readAndCompleteByDifficulty: Record<
  Difficulty,
  ReadAndCompleteItem[]
> = {
  easy: easyRaw as ReadAndCompleteItem[],
  medium: mediumRaw as ReadAndCompleteItem[],
  hard: hardRaw as ReadAndCompleteItem[],
};

export const readAndCompleteItems: ReadAndCompleteItem[] = [
  ...readAndCompleteByDifficulty.easy,
  ...readAndCompleteByDifficulty.medium,
  ...readAndCompleteByDifficulty.hard,
];

export const READ_AND_COMPLETE_COUNT = readAndCompleteItems.length;
