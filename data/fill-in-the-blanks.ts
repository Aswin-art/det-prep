import easyRaw from "./fill-in-the-blanks/easy.json";
import mediumRaw from "./fill-in-the-blanks/medium.json";
import hardRaw from "./fill-in-the-blanks/hard.json";
import type { Difficulty, FillInTheBlankItem } from "./types";

export const fillInTheBlanksByDifficulty: Record<
  Difficulty,
  FillInTheBlankItem[]
> = {
  easy: easyRaw as FillInTheBlankItem[],
  medium: mediumRaw as FillInTheBlankItem[],
  hard: hardRaw as FillInTheBlankItem[],
};

export const fillInTheBlanks: FillInTheBlankItem[] = [
  ...fillInTheBlanksByDifficulty.easy,
  ...fillInTheBlanksByDifficulty.medium,
  ...fillInTheBlanksByDifficulty.hard,
];

export const FILL_IN_THE_BLANK_COUNT = fillInTheBlanks.length;
