"use client";

import * as React from "react";
import { ArrowRight } from "@phosphor-icons/react";
import { AnimatePresence, motion } from "motion/react";
import type { ReadAndCompleteItem } from "@/data/types";
import { Button } from "@/components/ui/button";
import { Kbd } from "@/components/ui/kbd";
import {
  LetterDiff,
  PracticeFooterPortal,
  RESULT_MODAL_MS,
  ResultModal,
  SMOOTH_EASE,
} from "../shared/answer-feedback";
import { getMissingPart } from "../shared/blank";
import { CharBoxes } from "../shared/char-boxes";
import { playAnswerSound } from "../shared/sound";
import {
  formatClock,
  RAC_DEFAULT_TIME_LIMIT_SEC,
} from "../practice-session/logic";
import type { SessionRecord } from "../practice-session/types";
import { useQuestionTimer } from "../practice-session/use-countdown";
import { getRacBlanks, gradeRacItem, indexRacParts } from "./logic";

interface RacCardProps {
  item: ReadAndCompleteItem;
  timed: boolean;
  footerContainer: HTMLElement | null;
  onRecord: (record: SessionRecord) => void;
  onNext: () => void;
  onTimerTick: (state: {
    displaySec: number;
    progressPct: number;
    urgent: boolean;
  }) => void;
}

export function RacCard({
  item,
  timed,
  footerContainer,
  onRecord,
  onNext,
  onTimerTick,
}: RacCardProps) {
  const indexedParts = React.useMemo(() => indexRacParts(item), [item]);
  const blanks = React.useMemo(() => getRacBlanks(item), [item]);
  const limitSec = item.timeLimitSec || RAC_DEFAULT_TIME_LIMIT_SEC;
  const [answers, setAnswers] = React.useState<string[]>(() =>
    blanks.map((b) => " ".repeat(getMissingPart(b).length))
  );
  const [result, setResult] = React.useState<SessionRecord | null>(null);
  const [modalOpen, setModalOpen] = React.useState(false);
  const submittedRef = React.useRef(false);
  const inputRefs = React.useRef<Array<Array<HTMLInputElement | null>>>([]);

  const commit = React.useCallback(
    (elapsedSec: number, timedOut: boolean) => {
      if (submittedRef.current) return;
      submittedRef.current = true;
      const graded = gradeRacItem(item, answers);
      const record: SessionRecord = {
        question: { kind: "rac", item },
        blanks: graded,
        elapsedSec,
        timedOut,
      };
      playAnswerSound(graded.every((b) => b.correct));
      setResult(record);
      setModalOpen(true);
      onRecord(record);
    },
    [item, answers, onRecord]
  );

  const { elapsedSec, remainingSec, progressPct } = useQuestionTimer({
    limitSec,
    timed,
    running: result === null,
    onExpire: (elapsed) => commit(elapsed, true),
  });

  React.useEffect(() => {
    onTimerTick({
      displaySec: timed ? remainingSec : elapsedSec,
      progressPct,
      urgent: timed && result === null && remainingSec <= 20,
    });
  }, [timed, remainingSec, elapsedSec, progressPct, result, onTimerTick]);

  React.useEffect(() => {
    if (!result || !modalOpen) return;
    const id = window.setTimeout(() => setModalOpen(false), RESULT_MODAL_MS);
    return () => window.clearTimeout(id);
  }, [result, modalOpen]);

  const showExplanation = result !== null && !modalOpen;

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (showExplanation) {
        if (e.key === "Enter" && !e.repeat && !e.metaKey && !e.ctrlKey && !e.altKey) {
          e.preventDefault();
          onNext();
        }
        return;
      }
      if (!result && e.key === "Enter" && !e.repeat && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        commit(elapsedSec, false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [result, showExplanation, onNext, commit, elapsedSec]);

  const focusBlankEdge = (blankIndex: number, edge: "start" | "end") => {
    const row = inputRefs.current[blankIndex];
    if (!row || row.length === 0) return;
    const target = edge === "start" ? row[0] : row[row.length - 1];
    target?.focus();
  };

  const filledCount = answers.filter((a) => !a.includes(" ")).length;
  const allFilled = filledCount === blanks.length;
  const correctCount = result
    ? result.blanks.filter((b) => b.correct).length
    : 0;
  const allCorrect = result !== null && correctCount === result.blanks.length;
  const missedBlanks = result
    ? result.blanks
        .map((blank, idx) => ({ blank, number: idx + 1 }))
        .filter((entry) => !entry.blank.correct)
    : [];

  return (
    <article className="w-full max-w-3xl space-y-6 sm:space-y-8">
      <ResultModal open={modalOpen} correct={allCorrect} />

      <header className="space-y-1.5 sm:space-y-2">
        <div className="flex items-center justify-between gap-2 text-[11px] text-primary sm:text-xs">
          <span className="font-medium tracking-wide">
            Read and Complete · Lengkapi huruf yang hilang
          </span>
          <span className="shrink-0 font-mono text-muted-foreground tabular-nums">
            {filledCount}/{blanks.length} terisi
          </span>
        </div>
        <h2 className="text-lg font-semibold leading-snug tracking-tight text-foreground sm:text-xl md:text-2xl">
          {item.title}
        </h2>
      </header>

      <div className="text-[0.95rem] leading-[2.15] text-foreground/95 sm:text-[1.0625rem] sm:leading-[2.3] md:text-[1.125rem] md:leading-[2.4]">
        {indexedParts.map((entry, partIdx) => {
          if (entry.kind === "text") {
            return <React.Fragment key={partIdx}>{entry.text}</React.Fragment>;
          }
          const part = entry.blank;
          const bIdx = entry.blankIndex;
          const expectedMissing = getMissingPart(part);
          const hasNext = bIdx + 1 < blanks.length;
          const hasPrev = bIdx > 0;
          return (
            <CharBoxes
              key={partIdx}
              prefix={part.prefix}
              length={expectedMissing.length}
              value={answers[bIdx] ?? ""}
              onChange={(nextVal) =>
                setAnswers((prev) => {
                  const copy = [...prev];
                  copy[bIdx] = nextVal;
                  return copy;
                })
              }
              status={result ? "submitted" : "answering"}
              expected={expectedMissing}
              autoFocus={bIdx === 0}
              size="inline"
              ariaLabelPrefix={`Bagian ${bIdx + 1} diawali ${part.prefix}`}
              registerInput={(charIdx, el) => {
                if (!inputRefs.current[bIdx]) inputRefs.current[bIdx] = [];
                inputRefs.current[bIdx][charIdx] = el;
              }}
              onAdvanceBlank={
                hasNext ? () => focusBlankEdge(bIdx + 1, "start") : undefined
              }
              onRetreatBlank={
                hasPrev ? () => focusBlankEdge(bIdx - 1, "end") : undefined
              }
              onEnter={() => {
                if (allFilled || !hasNext) {
                  commit(elapsedSec, false);
                } else {
                  focusBlankEdge(bIdx + 1, "start");
                }
              }}
            />
          );
        })}
      </div>

      <AnimatePresence>
        {showExplanation && (
          <motion.section
            key="rac-explanation"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.34, ease: SMOOTH_EASE, delay: 0.12 }}
            className="space-y-6 border-t border-border pt-6"
          >
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-muted-foreground">
                <span>Paragraf lengkap</span>
                <span className="font-mono tabular-nums">
                  {result.timedOut ? "Waktu habis · " : ""}
                  {correctCount}/{result.blanks.length} ·{" "}
                  {formatClock(result.elapsedSec)}
                </span>
              </div>
              <p className="text-[0.98rem] leading-relaxed text-foreground">
                {indexedParts.map((entry, idx) =>
                  entry.kind === "text" ? (
                    <React.Fragment key={idx}>{entry.text}</React.Fragment>
                  ) : (
                    <strong
                      key={idx}
                      className="font-semibold text-primary underline decoration-primary/35 decoration-2 underline-offset-4"
                    >
                      {entry.blank.word}
                    </strong>
                  )
                )}
              </p>
            </div>

            <div className="space-y-3">
              <div className="text-xs font-medium text-muted-foreground">
                {missedBlanks.length === 0
                  ? "Tidak ada kesalahan — semua kata benar."
                  : `Bagian yang salah (${missedBlanks.length})`}
              </div>
              {missedBlanks.length > 0 && (
                <div className="grid grid-cols-1 gap-x-10 gap-y-3 sm:grid-cols-2">
                  {missedBlanks.map(({ blank, number }) => (
                    <div
                      key={number}
                      className="flex items-start justify-between gap-3"
                    >
                      <div className="flex items-start gap-2.5">
                        <span className="w-5 pt-0.5 font-mono text-xs text-muted-foreground tabular-nums">
                          {number}.
                        </span>
                        <LetterDiff result={blank} />
                      </div>
                      <span className="pt-0.5 text-xs font-semibold text-emerald-700">
                        {blank.word}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      <PracticeFooterPortal container={footerContainer}>
        <div className="hidden items-center gap-4 text-[11px] text-muted-foreground sm:flex">
          <span className="flex items-center gap-1.5">
            <Kbd>Tab</Kbd> lanjut
          </span>
          <span className="flex items-center gap-1.5">
            <Kbd>Backspace</Kbd> hapus
          </span>
          <span className="flex items-center gap-1.5">
            <Kbd>{showExplanation ? "Enter" : "Ctrl+Enter"}</Kbd>{" "}
            {showExplanation ? "lanjut" : "kirim"}
          </span>
        </div>

        <div className="w-full sm:ml-auto sm:w-auto">
          <AnimatePresence mode="wait" initial={false}>
            {!result ? (
              <motion.div
                key="actions-answering"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18, ease: SMOOTH_EASE }}
              >
                <Button
                  size="lg"
                  onClick={() => commit(elapsedSec, false)}
                  className="w-full sm:w-auto"
                >
                  Kirim
                  <ArrowRight className="size-3.5" />
                </Button>
              </motion.div>
            ) : showExplanation ? (
              <motion.div
                key="actions-next"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.24, ease: SMOOTH_EASE, delay: 0.18 }}
              >
                <Button
                  size="lg"
                  onClick={onNext}
                  className="w-full sm:w-auto"
                >
                  Paragraf berikutnya
                  <ArrowRight className="size-3.5" />
                </Button>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </PracticeFooterPortal>
    </article>
  );
}
