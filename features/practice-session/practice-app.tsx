"use client";

import * as React from "react";
import {
  ArrowLeft,
  CaretLeft,
  CaretRight,
  CheckCircle,
  Clock,
} from "@phosphor-icons/react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { fillInTheBlanks } from "@/data/fill-in-the-blanks";
import { readAndCompleteItems } from "@/data/read-and-complete";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { FibCard } from "../fill-in-the-blanks/fib-card";
import { RacCard } from "../read-and-complete/rac-card";
import { SMOOTH_EASE } from "../shared/answer-feedback";
import { formatTypedAnswer } from "../shared/blank";
import {
  createDeck,
  drawNextQuestion,
  filterByDifficulty,
  formatClock,
  getTimeLimitSec,
  isRecordPerfect,
  type SessionDeck,
} from "./logic";
import { ModePicker } from "./mode-picker";
import { ReviewScreen } from "./review-screen";
import type {
  DifficultyFilter,
  SessionMode,
  SessionQuestion,
  SessionRecord,
} from "./types";

type Phase = "picker" | "practicing" | "review";

interface ActiveState {
  question: SessionQuestion;
  questionNumber: number;
  renderKey: string;
}

export function PracticeApp() {
  const [phase, setPhase] = React.useState<Phase>("picker");
  const [mode, setMode] = React.useState<SessionMode>("fib");
  const [difficulty, setDifficulty] = React.useState<DifficultyFilter>("all");
  const [timed, setTimed] = React.useState(true);
  const [records, setRecords] = React.useState<SessionRecord[]>([]);
  const [active, setActive] = React.useState<ActiveState | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [footerEl, setFooterEl] = React.useState<HTMLDivElement | null>(null);
  const [timerDisplay, setTimerDisplay] = React.useState({
    displaySec: 0,
    progressPct: 100,
    urgent: false,
  });

  const deckRef = React.useRef<SessionDeck | null>(null);
  const runIdRef = React.useRef(0);

  const fibCounts = React.useMemo<Record<DifficultyFilter, number>>(
    () => ({
      all: fillInTheBlanks.length,
      easy: filterByDifficulty(fillInTheBlanks, "easy").length,
      medium: filterByDifficulty(fillInTheBlanks, "medium").length,
      hard: filterByDifficulty(fillInTheBlanks, "hard").length,
    }),
    []
  );

  const racCounts = React.useMemo<Record<DifficultyFilter, number>>(
    () => ({
      all: readAndCompleteItems.length,
      easy: filterByDifficulty(readAndCompleteItems, "easy").length,
      medium: filterByDifficulty(readAndCompleteItems, "medium").length,
      hard: filterByDifficulty(readAndCompleteItems, "hard").length,
    }),
    []
  );

  const openQuestion = React.useCallback(
    (question: SessionQuestion, questionNumber: number) => {
      setActive({
        question,
        questionNumber,
        renderKey: `${runIdRef.current}-${questionNumber}-${question.item.id}`,
      });
      setTimerDisplay({
        displaySec: timed ? getTimeLimitSec(question) : 0,
        progressPct: 100,
        urgent: false,
      });
    },
    [timed]
  );

  const startNewSession = React.useCallback(
    (targetMode: SessionMode = mode, targetDiff: DifficultyFilter = difficulty) => {
      runIdRef.current += 1;
      const fibPool = filterByDifficulty(fillInTheBlanks, targetDiff);
      const racPool = filterByDifficulty(readAndCompleteItems, targetDiff);
      const deck = createDeck(targetMode, fibPool, racPool);
      const drawn = drawNextQuestion(deck);
      deckRef.current = drawn.deck;
      setRecords([]);
      setMobileMenuOpen(false);
      setPhase("practicing");
      openQuestion(drawn.question, 1);
    },
    [mode, difficulty, openQuestion]
  );

  const handleRecord = React.useCallback((record: SessionRecord) => {
    setRecords((prev) => [...prev, record]);
  }, []);

  const handleNext = React.useCallback(() => {
    if (!active || !deckRef.current) return;
    const drawn = drawNextQuestion(deckRef.current);
    deckRef.current = drawn.deck;
    openQuestion(drawn.question, active.questionNumber + 1);
  }, [active, openQuestion]);

  const handleBack = React.useCallback(() => {
    setMobileMenuOpen(false);
    setPhase("picker");
  }, []);

  const handleDone = React.useCallback(() => {
    setMobileMenuOpen(false);
    if (records.length > 0) {
      setPhase("review");
    } else {
      setPhase("picker");
    }
  }, [records.length]);

  const missedRecords = React.useMemo(
    () => records.filter((r) => !isRecordPerfect(r)),
    [records]
  );

  const sidebarContent = (
    <div className="flex w-full flex-col gap-3 md:w-44">
      <div className="flex flex-col gap-1.5">
        <span className="text-[11px] font-medium tracking-wide text-muted-foreground">
          Salah ({missedRecords.length})
        </span>
        {missedRecords.length === 0 ? (
          <p className="rounded-lg bg-muted/60 px-2.5 py-2 text-[11px] text-muted-foreground">
            Belum ada yang salah
          </p>
        ) : (
          <div className="max-h-56 space-y-1.5 overflow-y-auto pr-0.5">
            {missedRecords.map((record, idx) => {
              if (record.question.kind === "fib") {
                const blank = record.blanks[0];
                return (
                  <div
                    key={`${record.question.item.id}-${idx}`}
                    className="rounded-lg border border-rose-200/80 bg-rose-50/70 px-2.5 py-2 text-xs"
                  >
                    <div className="font-semibold text-foreground">
                      {blank.word}
                    </div>
                    <div className="truncate font-mono text-[11px] text-rose-600 line-through decoration-rose-300">
                      {formatTypedAnswer(blank.prefix, blank.typedMissing)}
                    </div>
                  </div>
                );
              }
              const wrongCount = record.blanks.filter((b) => !b.correct).length;
              return (
                <div
                  key={`${record.question.item.id}-${idx}`}
                  className="rounded-lg border border-rose-200/80 bg-rose-50/70 px-2.5 py-2 text-xs"
                >
                  <div className="line-clamp-2 font-medium leading-snug text-foreground">
                    {record.question.item.title}
                  </div>
                  <div className="mt-0.5 font-mono text-[11px] text-rose-600">
                    {wrongCount}/{record.blanks.length} salah
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="flex items-center gap-2.5">
        <Button
          variant="ghost"
          size="icon-lg"
          onClick={handleBack}
          aria-label="Kembali ke menu"
          title="Kembali"
          className="size-12 flex-1 rounded-lg bg-secondary text-primary hover:bg-accent"
        >
          <ArrowLeft weight="bold" className="size-5" />
        </Button>
        <Button
          variant="ghost"
          size="icon-lg"
          disabled={records.length === 0}
          onClick={handleDone}
          aria-label="Selesai dan lihat hasil"
          title="Selesai"
          className="size-12 flex-1 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 hover:text-white disabled:bg-emerald-600/35 disabled:text-white"
        >
          <CheckCircle weight="fill" className="size-5" />
        </Button>
      </div>
    </div>
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-dvh flex-col bg-background text-foreground">
        <AnimatePresence mode="wait" initial={false}>
          {phase === "picker" && (
            <motion.div
              key="phase-picker"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.26, ease: SMOOTH_EASE }}
              className="flex flex-1 flex-col"
            >
              <ModePicker
                mode={mode}
                onModeChange={setMode}
                difficulty={difficulty}
                onDifficultyChange={setDifficulty}
                timed={timed}
                onTimedChange={setTimed}
                fibCounts={fibCounts}
                racCounts={racCounts}
                onStart={() => startNewSession(mode, difficulty)}
              />
            </motion.div>
          )}

          {phase === "practicing" && active && (
            <motion.div
              key="phase-practicing"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.26, ease: SMOOTH_EASE }}
              className="flex min-h-dvh flex-1 flex-col"
            >
              <header className="sticky top-0 z-30 bg-background/95 backdrop-blur-xs">
                <div className="mx-auto flex h-14 max-w-5xl items-center justify-center px-6">
                  <motion.div
                    aria-label={timed ? "Sisa waktu" : "Waktu berjalan"}
                    animate={
                      timerDisplay.urgent ? { scale: [1, 1.06, 1] } : { scale: 1 }
                    }
                    transition={
                      timerDisplay.urgent
                        ? { duration: 0.9, repeat: Infinity, ease: "easeInOut" }
                        : { duration: 0.2 }
                    }
                    className={cn(
                      "flex items-center gap-1.5 rounded-md px-3.5 py-1.5 font-mono text-sm font-medium tabular-nums transition-colors",
                      timerDisplay.urgent
                        ? "bg-rose-100 text-rose-600"
                        : "bg-secondary text-primary"
                    )}
                  >
                    <Clock weight="fill" className="size-3.5" />
                    <span>{formatClock(timerDisplay.displaySec)}</span>
                  </motion.div>
                </div>

                {timed && (
                  <Progress
                    value={timerDisplay.progressPct}
                    aria-label="Progres waktu soal"
                    className={cn(
                      "block w-full gap-0 [&_[data-slot=progress-indicator]]:transition-[width] [&_[data-slot=progress-indicator]]:duration-200 [&_[data-slot=progress-indicator]]:ease-linear [&_[data-slot=progress-track]]:h-[3px] [&_[data-slot=progress-track]]:bg-secondary/70",
                      timerDisplay.urgent
                        ? "[&_[data-slot=progress-indicator]]:bg-rose-500"
                        : "[&_[data-slot=progress-indicator]]:bg-primary"
                    )}
                  />
                )}
              </header>

              <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-stretch gap-4 px-4 pt-4 pb-8 sm:px-8 md:flex-row md:items-center md:gap-8 md:px-10 md:py-12">
                {/* Mobile left-side arrow toggle placed in-flow so it never overlaps scrolling text */}
                <div className="flex flex-col items-start gap-2 md:hidden">
                  <Button
                    variant="secondary"
                    size="icon"
                    onClick={() => setMobileMenuOpen((prev) => !prev)}
                    aria-expanded={mobileMenuOpen}
                    aria-label={mobileMenuOpen ? "Tutup menu" : "Buka menu"}
                    className="border border-border/80 shadow-xs"
                  >
                    {mobileMenuOpen ? (
                      <CaretLeft weight="bold" className="size-4" />
                    ) : (
                      <CaretRight weight="bold" className="size-4" />
                    )}
                  </Button>

                  <AnimatePresence>
                    {mobileMenuOpen && (
                      <motion.div
                        key="mobile-left-drawer"
                        initial={{ opacity: 0, y: -6, height: 0 }}
                        animate={{ opacity: 1, y: 0, height: "auto" }}
                        exit={{ opacity: 0, y: -6, height: 0 }}
                        transition={{ duration: 0.2, ease: SMOOTH_EASE }}
                        className="w-full overflow-hidden"
                      >
                        <div className="rounded-xl border border-border bg-card p-3 shadow-sm">
                          {sidebarContent}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <aside
                  aria-label="Daftar salah dan aksi sesi"
                  className="hidden shrink-0 self-start md:sticky md:top-24 md:flex"
                >
                  {sidebarContent}
                </aside>

                <div className="flex min-w-0 flex-1 justify-center overflow-x-clip">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={active.renderKey}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      transition={{ duration: 0.24, ease: SMOOTH_EASE }}
                      className="flex w-full justify-center"
                    >
                      {active.question.kind === "fib" ? (
                        <FibCard
                          item={active.question.item}
                          timed={timed}
                          footerContainer={footerEl}
                          onRecord={handleRecord}
                          onNext={handleNext}
                          onTimerTick={setTimerDisplay}
                        />
                      ) : (
                        <RacCard
                          item={active.question.item}
                          timed={timed}
                          footerContainer={footerEl}
                          onRecord={handleRecord}
                          onNext={handleNext}
                          onTimerTick={setTimerDisplay}
                        />
                      )}
                    </motion.div>
                  </AnimatePresence>
                </div>
              </main>

              <footer className="sticky bottom-0 z-20 border-t border-border/70 bg-background/95 backdrop-blur-xs">
                <div
                  ref={setFooterEl}
                  className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-4 sm:px-8 md:px-10"
                />
              </footer>
            </motion.div>
          )}

          {phase === "review" && (
            <motion.div
              key="phase-review"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.26, ease: SMOOTH_EASE }}
              className="flex flex-1 flex-col"
            >
              <ReviewScreen
                mode={mode}
                difficulty={difficulty}
                timed={timed}
                records={records}
                onMainMenu={() => setPhase("picker")}
                onNewSession={() => startNewSession(mode, difficulty)}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
