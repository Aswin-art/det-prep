import assert from "node:assert/strict";
import { fillInTheBlanks } from "../data/fill-in-the-blanks";
import { readAndCompleteItems } from "../data/read-and-complete";
import { gradeFibItem, splitFibSentence } from "./fill-in-the-blanks/logic";
import {
  computeSessionStats,
  createDeck,
  drawNextQuestion,
  filterByDifficulty,
  formatClock,
  isRecordPerfect,
} from "./practice-session/logic";
import { getRacBlanks, gradeRacItem, indexRacParts } from "./read-and-complete/logic";
import { formatTypedAnswer, getMissingPart, gradeBlank } from "./shared/blank";

// 1. Blank helpers & grading
assert.equal(getMissingPart({ word: "austerity", prefix: "aust" }), "erity");
assert.equal(gradeBlank({ word: "austerity", prefix: "aust" }, "ERITY").correct, true);
assert.equal(gradeBlank({ word: "austerity", prefix: "aust" }, "er t ").correct, false);
assert.equal(formatTypedAnswer("aust", "     "), "aust_____");
assert.equal(formatTypedAnswer("aust", "er t "), "auster_t_");

// 2. FIB slice logic against real data
const fibSample = fillInTheBlanks[0];
const [before, after] = splitFibSentence(fibSample);
assert.ok(before.length > 0 && after.length > 0, "FIB sentence splits cleanly");
assert.equal(
  gradeFibItem(fibSample, getMissingPart(fibSample.blank))[0].correct,
  true
);
assert.equal(gradeFibItem(fibSample, "wrong")[0].correct, false);

// 3. RAC slice logic against real data
const racSample = readAndCompleteItems[0];
const racBlanks = getRacBlanks(racSample);
assert.ok(racBlanks.length > 0, "RAC has blanks");
const indexedBlanks = indexRacParts(racSample).filter((p) => p.kind === "blank");
assert.deepEqual(
  indexedBlanks.map((b) => b.blankIndex),
  racBlanks.map((_, i) => i)
);
const perfectRac = gradeRacItem(
  racSample,
  racBlanks.map((b) => getMissingPart(b))
);
assert.ok(perfectRac.every((r) => r.correct));
const partialRac = gradeRacItem(racSample, [getMissingPart(racBlanks[0])]);
assert.equal(partialRac[0].correct, true);
assert.equal(partialRac[1].correct, false);

// 4. Difficulty filtering
assert.equal(filterByDifficulty(fillInTheBlanks, "all").length, 1500);
assert.equal(filterByDifficulty(fillInTheBlanks, "easy").length, 500);
assert.equal(filterByDifficulty(fillInTheBlanks, "medium").length, 500);
assert.equal(filterByDifficulty(fillInTheBlanks, "hard").length, 500);
assert.equal(filterByDifficulty(readAndCompleteItems, "easy").length, 500);
assert.equal(filterByDifficulty(readAndCompleteItems, "medium").length, 500);
assert.equal(filterByDifficulty(readAndCompleteItems, "hard").length, 500);
assert.ok(filterByDifficulty(fillInTheBlanks, "easy").every((x) => x.difficulty === "easy"));

// 5. Endless deck: no duplicates through full cycle & mixed alternates
const rng = () => 0.42;
let fibDeck = createDeck("fib", fillInTheBlanks.slice(0, 5), [], rng);
const seen = new Set<string>();
for (let i = 0; i < 5; i++) {
  const next = drawNextQuestion(fibDeck, rng);
  assert.equal(next.question.kind, "fib");
  seen.add(next.question.item.id);
  fibDeck = next.deck;
}
assert.equal(seen.size, 5, "No duplicate FIB items in full cycle");
// Wraps around cleanly after exhaustion
const wrapped = drawNextQuestion(fibDeck, rng);
assert.equal(wrapped.question.kind, "fib");

let mixedDeck = createDeck(
  "mixed",
  fillInTheBlanks.slice(0, 3),
  readAndCompleteItems.slice(0, 3),
  rng
);
const mixedKinds: string[] = [];
for (let i = 0; i < 4; i++) {
  const next = drawNextQuestion(mixedDeck, rng);
  mixedKinds.push(next.question.kind);
  mixedDeck = next.deck;
}
assert.deepEqual(mixedKinds, ["fib", "rac", "fib", "rac"]);

// 5. Stats & clock formatting
const rec1 = {
  question: { kind: "fib" as const, item: fibSample },
  blanks: gradeFibItem(fibSample, getMissingPart(fibSample.blank)),
  elapsedSec: 12,
  timedOut: false,
};
const rec2 = {
  question: { kind: "rac" as const, item: racSample },
  blanks: partialRac,
  elapsedSec: 90,
  timedOut: true,
};
assert.equal(isRecordPerfect(rec1), true);
assert.equal(isRecordPerfect(rec2), false);
const stats = computeSessionStats([rec1, rec2]);
assert.equal(stats.totalItems, 2);
assert.equal(stats.totalBlanks, 1 + racBlanks.length);
assert.equal(stats.correctBlanks, 2);
assert.equal(stats.totalTimeSec, 102);
assert.equal(stats.avgTimePerItemSec, 51);
assert.equal(formatClock(0), "0:00");
assert.equal(formatClock(125), "2:05");

console.log("self-check passed:", {
  fibPool: fillInTheBlanks.length,
  racPool: readAndCompleteItems.length,
});
