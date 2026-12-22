import rawItems from "./read-and-complete.json";
import type { ReadAndCompleteItem } from "./types";

export const readAndCompleteItems: ReadAndCompleteItem[] =
  rawItems as ReadAndCompleteItem[];

export const READ_AND_COMPLETE_COUNT = readAndCompleteItems.length;

