import rawItems from "./fill-in-the-blanks.json";
import type { FillInTheBlankItem } from "./types";

export const fillInTheBlanks: FillInTheBlankItem[] =
  rawItems as FillInTheBlankItem[];

export const FILL_IN_THE_BLANK_COUNT = fillInTheBlanks.length;

