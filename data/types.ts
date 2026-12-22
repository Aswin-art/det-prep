export type Difficulty = "easy" | "medium" | "hard";

export interface BlankToken {
  word: string; // Full target word, e.g. "development"
  prefix: string; // Visible start, e.g. "devel" (missing = "opment")
}

export interface FillInTheBlankItem {
  id: string;
  difficulty: Difficulty;
  sentence: string; // e.g. "Economic {{blank}} depends on education."
  blank: BlankToken;
  explanation?: string;
}

export interface ReadAndCompleteItem {
  id: string;
  title: string;
  difficulty: Difficulty;
  timeLimitSec: number; // e.g. 180
  parts: Array<string | BlankToken>;
}

