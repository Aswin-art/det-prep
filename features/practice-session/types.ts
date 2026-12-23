import type {
  Difficulty,
  FillInTheBlankItem,
  ReadAndCompleteItem,
} from "@/data/types";

export type SessionMode = "fib" | "rac" | "mixed";
export type DifficultyFilter = "all" | Difficulty;

export type SessionQuestion =
  | { kind: "fib"; item: FillInTheBlankItem }
  | { kind: "rac"; item: ReadAndCompleteItem };

export interface BlankResult {
  word: string;
  prefix: string;
  expectedMissing: string;
  typedMissing: string;
  correct: boolean;
}

export interface SessionRecord {
  question: SessionQuestion;
  blanks: BlankResult[];
  elapsedSec: number;
  timedOut: boolean;
}

export interface SessionStats {
  totalItems: number;
  totalBlanks: number;
  correctBlanks: number;
  accuracyPct: number;
  totalTimeSec: number;
  avgTimePerItemSec: number;
}

