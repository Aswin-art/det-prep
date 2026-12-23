import type {
  Difficulty,
  FillInTheBlankItem,
  ReadAndCompleteItem,
} from "@/data/types";
import type {
  DifficultyFilter,
  SessionMode,
  SessionQuestion,
  SessionRecord,
  SessionStats,
} from "./types";

export function filterByDifficulty<T extends { difficulty: Difficulty }>(
  items: readonly T[],
  difficulty: DifficultyFilter
): T[] {
  if (difficulty === "all") return [...items];
  return items.filter((item) => item.difficulty === difficulty);
}

export const FIB_TIME_LIMIT_SEC = 20;
export const RAC_DEFAULT_TIME_LIMIT_SEC = 180;

export function shuffle<T>(items: readonly T[], rng = Math.random): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export interface SessionDeck {
  mode: SessionMode;
  fibOrder: FillInTheBlankItem[];
  racOrder: ReadAndCompleteItem[];
  fibIndex: number;
  racIndex: number;
  step: number;
}

export function createDeck(
  mode: SessionMode,
  fibPool: readonly FillInTheBlankItem[],
  racPool: readonly ReadAndCompleteItem[],
  rng = Math.random
): SessionDeck {
  return {
    mode,
    fibOrder: shuffle(fibPool, rng),
    racOrder: shuffle(racPool, rng),
    fibIndex: 0,
    racIndex: 0,
    step: 0,
  };
}

export function drawNextQuestion(
  deck: SessionDeck,
  rng = Math.random
): { question: SessionQuestion; deck: SessionDeck } {
  const wantRac =
    deck.mode === "rac" || (deck.mode === "mixed" && deck.step % 2 === 1);

  if (wantRac && deck.racOrder.length > 0) {
    let { racOrder, racIndex } = deck;
    if (racIndex >= racOrder.length) {
      racOrder = shuffle(racOrder, rng);
      racIndex = 0;
    }
    const item = racOrder[racIndex];
    return {
      question: { kind: "rac", item },
      deck: { ...deck, racOrder, racIndex: racIndex + 1, step: deck.step + 1 },
    };
  }

  let { fibOrder, fibIndex } = deck;
  if (fibIndex >= fibOrder.length) {
    fibOrder = shuffle(fibOrder, rng);
    fibIndex = 0;
  }
  const item = fibOrder[fibIndex];
  return {
    question: { kind: "fib", item },
    deck: { ...deck, fibOrder, fibIndex: fibIndex + 1, step: deck.step + 1 },
  };
}

export function getTimeLimitSec(question: SessionQuestion): number {
  return question.kind === "fib"
    ? FIB_TIME_LIMIT_SEC
    : question.item.timeLimitSec || RAC_DEFAULT_TIME_LIMIT_SEC;
}

export function computeSessionStats(records: readonly SessionRecord[]): SessionStats {
  const totalItems = records.length;
  let totalBlanks = 0;
  let correctBlanks = 0;
  let totalTimeSec = 0;

  for (const record of records) {
    totalBlanks += record.blanks.length;
    totalTimeSec += record.elapsedSec;
    for (const blank of record.blanks) {
      if (blank.correct) correctBlanks++;
    }
  }

  return {
    totalItems,
    totalBlanks,
    correctBlanks,
    accuracyPct: totalBlanks > 0 ? Math.round((correctBlanks / totalBlanks) * 100) : 0,
    totalTimeSec,
    avgTimePerItemSec: totalItems > 0 ? Math.round(totalTimeSec / totalItems) : 0,
  };
}

export function formatClock(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export function isRecordPerfect(record: SessionRecord): boolean {
  return record.blanks.every((b) => b.correct);
}

