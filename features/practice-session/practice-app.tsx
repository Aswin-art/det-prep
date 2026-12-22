"use client";

import * as React from "react";
import { ArrowLeft, Clock } from "@phosphor-icons/react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { fillInTheBlanks } from "@/data/fill-in-the-blanks";
import { readAndCompleteItems } from "@/data/read-and-complete";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { FibCard } from "../fill-in-the-blanks/fib-card";
import { RacCard } from "../read-and-complete/rac-card";
import { SMOOTH_EASE } from "../shared/answer-feedback";
import {
  computeSessionStats,
  createDeck,
  drawNextQuestion,
  formatClock,
  getTimeLimitSec,
  type SessionDeck,
} from "./logic";
import { ModePicker } from "./mode-picker";
import { ReviewScreen } from "./review-screen";
import type { SessionMode, SessionQuestion, SessionRecord } from "./types";

type Phase = "picker" | "practicing" | "review";

interface ActiveState {
  question: SessionQuestion;
  questionNumber: number;
  renderKey: string;
}

export function PracticeApp() {
  const [phase, setPhase] = React.useState<Phase>("picker");
  const [mode, setMode] = React.useState<SessionMode>("fib");
  const [timed, setTimed] = React.useState(true);
  const [records, setRecords] = React.useState<SessionRecord[]>([]);
  const [active, setActive] = React.useState<ActiveState | null>(null);
  const [timerDisplay, setTimerDisplay] = React.useState({
    displaySec: 0,
    progressPct: 100,
    urgent: false,
  });

  const deckRef = React.useRef<SessionDeck | null>(null);
  const runIdRef = React.useRef(0);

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
    (targetMode: SessionMode = mode) => {
      runIdRef.current += 1;
      const deck = createDeck(targetMode, fillInTheBlanks, readAndCompleteItems);
      const drawn = drawNextQuestion(deck);
      deckRef.current = drawn.deck;
      setRecords([]);
      setPhase("practicing");
      openQuestion(drawn.question, 1);
    },
    [mode, openQuestion]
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

  const handleFinish = React.useCallback(() => {
    if (records.length > 0) {
      setPhase("review");
    } else {
      setPhase("picker");
    }
  }, [records.length]);

  const stats = React.useMemo(() => computeSessionStats(records), [records]);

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
                timed={timed}
                onTimedChange={setTimed}
                fibCount={fillInTheBlanks.length}
                racCount={readAndCompleteItems.length}
                onStart={() => startNewSession(mode)}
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
              className="flex flex-1 flex-col"
            >
              <header className="sticky top-0 z-20 bg-background/90 backdrop-blur-xs">
                <div className="mx-auto grid h-16 max-w-3xl grid-cols-3 items-center gap-4 px-6 sm:px-10">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={handleFinish}
                    aria-label="Back to menu"
                    className="justify-self-start text-muted-foreground hover:bg-secondary hover:text-primary"
                  >
                    <ArrowLeft className="size-4" />
                  </Button>

                  <motion.div
                    aria-label={timed ? "Time remaining" : "Elapsed time"}
                    animate={
                      timerDisplay.urgent ? { scale: [1, 1.06, 1] } : { scale: 1 }
                    }
                    transition={
                      timerDisplay.urgent
                        ? { duration: 0.9, repeat: Infinity, ease: "easeInOut" }
                        : { duration: 0.2 }
                    }
                    className={cn(
                      "flex items-center gap-1.5 justify-self-center rounded-md px-3 py-1.5 font-mono text-sm font-medium tabular-nums transition-colors",
                      timerDisplay.urgent
                        ? "bg-rose-100 text-rose-600"
                        : "bg-secondary text-primary"
                    )}
                  >
                    <Clock weight="fill" className="size-3.5" />
                    <span>{formatClock(timerDisplay.displaySec)}</span>
                  </motion.div>

                  <div className="flex items-center justify-end justify-self-end">
                    <AnimatePresence>
                      {records.length > 0 && (
                        <motion.div
                          key="header-done"
                          initial={{ opacity: 0, scale: 0.92 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.92 }}
                          transition={{ duration: 0.2, ease: SMOOTH_EASE }}
                          className="flex items-center gap-2"
                        >
                          <span className="hidden font-mono text-xs text-muted-foreground tabular-nums sm:inline">
                            {stats.accuracyPct}%
                          </span>
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => setPhase("review")}
                          >
                            Done
                          </Button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                {timed && (
                  <Progress
                    value={timerDisplay.progressPct}
                    aria-label="Question timer progress"
                    className={cn(
                      "block w-full gap-0 [&_[data-slot=progress-indicator]]:transition-[width] [&_[data-slot=progress-indicator]]:duration-200 [&_[data-slot=progress-indicator]]:ease-linear [&_[data-slot=progress-track]]:h-[3px] [&_[data-slot=progress-track]]:bg-secondary/70",
                      timerDisplay.urgent
                        ? "[&_[data-slot=progress-indicator]]:bg-rose-500"
                        : "[&_[data-slot=progress-indicator]]:bg-primary"
                    )}
                  />
                )}
              </header>

              <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center overflow-x-clip px-6 py-10 sm:px-10 sm:py-14">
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
                        onRecord={handleRecord}
                        onNext={handleNext}
                        onTimerTick={setTimerDisplay}
                      />
                    ) : (
                      <RacCard
                        item={active.question.item}
                        timed={timed}
                        onRecord={handleRecord}
                        onNext={handleNext}
                        onTimerTick={setTimerDisplay}
                      />
                    )}
                  </motion.div>
                </AnimatePresence>
              </main>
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
                timed={timed}
                records={records}
                onMainMenu={() => setPhase("picker")}
                onNewSession={() => startNewSession(mode)}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
