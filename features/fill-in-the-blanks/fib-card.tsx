"use client";

import * as React from "react";
import { ArrowRight } from "@phosphor-icons/react";
import { AnimatePresence, motion } from "motion/react";
import type { FillInTheBlankItem } from "@/data/types";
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
import { formatClock, FIB_TIME_LIMIT_SEC } from "../practice-session/logic";
import type { SessionRecord } from "../practice-session/types";
import { useQuestionTimer } from "../practice-session/use-countdown";
import { gradeFibItem, splitFibSentence } from "./logic";

interface FibCardProps {
  item: FillInTheBlankItem;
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

export function FibCard({
  item,
  timed,
  footerContainer,
  onRecord,
  onNext,
  onTimerTick,
}: FibCardProps) {
  const expectedMissing = getMissingPart(item.blank);
  const [before, after] = React.useMemo(() => splitFibSentence(item), [item]);
  const [value, setValue] = React.useState(() => " ".repeat(expectedMissing.length));
  const [result, setResult] = React.useState<SessionRecord | null>(null);
  const [modalOpen, setModalOpen] = React.useState(false);
  const submittedRef = React.useRef(false);

  const commit = React.useCallback(
    (elapsedSec: number, timedOut: boolean) => {
      if (submittedRef.current) return;
      submittedRef.current = true;
      const blanks = gradeFibItem(item, value);
      const record: SessionRecord = {
        question: { kind: "fib", item },
        blanks,
        elapsedSec,
        timedOut,
      };
      playAnswerSound(blanks[0]?.correct ?? false);
      setResult(record);
      setModalOpen(true);
      onRecord(record);
    },
    [item, value, onRecord]
  );

  const { elapsedSec, remainingSec, progressPct } = useQuestionTimer({
    limitSec: FIB_TIME_LIMIT_SEC,
    timed,
    running: result === null,
    onExpire: (elapsed) => commit(elapsed, true),
  });

  React.useEffect(() => {
    onTimerTick({
      displaySec: timed ? remainingSec : elapsedSec,
      progressPct,
      urgent: timed && result === null && remainingSec <= 5,
    });
  }, [timed, remainingSec, elapsedSec, progressPct, result, onTimerTick]);

  React.useEffect(() => {
    if (!result || !modalOpen) return;
    const id = window.setTimeout(() => setModalOpen(false), RESULT_MODAL_MS);
    return () => window.clearTimeout(id);
  }, [result, modalOpen]);

  const showExplanation = result !== null && !modalOpen;

  React.useEffect(() => {
    if (!showExplanation) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Enter" && !e.repeat && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        onNext();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [showExplanation, onNext]);

  const blankResult = result?.blanks[0];
  const isCorrect = blankResult?.correct ?? false;

  return (
    <article className="w-full max-w-3xl space-y-8 sm:space-y-10">
      <ResultModal open={modalOpen} correct={isCorrect} />

      <div className="space-y-4 sm:space-y-6">
        <p className="text-[11px] font-medium tracking-wide text-primary sm:text-xs">
          Fill in the Blanks · Lengkapi huruf yang hilang
        </p>

        <p className="font-sans text-[1.1875rem] leading-[1.9] tracking-[-0.01em] text-foreground sm:text-2xl sm:leading-[1.85] md:text-[1.75rem] md:leading-[1.9]">
          {before}
          <CharBoxes
            prefix={item.blank.prefix}
            length={expectedMissing.length}
            value={value}
            onChange={setValue}
            status={result ? "submitted" : "answering"}
            expected={expectedMissing}
            autoFocus
            size="lg"
            ariaLabelPrefix={`Kata rumpang diawali ${item.blank.prefix}`}
            onEnter={() => commit(elapsedSec, false)}
          />
          {after}
        </p>
      </div>

      <AnimatePresence>
        {showExplanation && blankResult && (
          <motion.section
            key="fib-explanation"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.34, ease: SMOOTH_EASE, delay: 0.12 }}
            className="space-y-5 border-t border-border pt-6"
          >
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-xs font-medium text-muted-foreground">
                <span>Kalimat lengkap</span>
                <span className="font-mono tabular-nums">
                  {result.timedOut ? "Waktu habis · " : ""}
                  {formatClock(result.elapsedSec)}
                </span>
              </div>
              <p className="text-base leading-relaxed text-foreground sm:text-[1.0625rem]">
                {before}
                <strong className="font-semibold text-primary underline decoration-primary/40 decoration-2 underline-offset-4">
                  {item.blank.word}
                </strong>
                {after}
              </p>
            </div>

            {!isCorrect && (
              <div className="space-y-1.5">
                <div className="text-xs font-medium text-muted-foreground">
                  Bagian yang salah
                </div>
                <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                  <LetterDiff result={blankResult} />
                  <span className="text-xs text-muted-foreground">
                    Jawaban benar:{" "}
                    <strong className="font-semibold text-emerald-700">
                      {item.blank.word}
                    </strong>
                  </span>
                </div>
              </div>
            )}

            {item.explanation && (
              <p className="text-sm leading-relaxed text-muted-foreground">
                {item.explanation}
              </p>
            )}
          </motion.section>
        )}
      </AnimatePresence>

      <PracticeFooterPortal container={footerContainer}>
        <div className="hidden items-center gap-4 text-[11px] text-muted-foreground sm:flex">
          <span className="flex items-center gap-1.5">
            <Kbd>←/→</Kbd> pindah
          </span>
          <span className="flex items-center gap-1.5">
            <Kbd>Backspace</Kbd> hapus
          </span>
          <span className="flex items-center gap-1.5">
            <Kbd>Enter</Kbd> {showExplanation ? "lanjut" : "kirim"}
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
                  Soal berikutnya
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
