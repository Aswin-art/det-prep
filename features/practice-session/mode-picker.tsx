"use client";

import * as React from "react";
import {
  ArrowLeft,
  ArrowRight,
  Article,
  Check,
  Shuffle,
  Textbox,
  Timer,
} from "@phosphor-icons/react";
import { AnimatePresence, motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { SMOOTH_EASE } from "../shared/answer-feedback";
import type { DifficultyFilter, SessionMode } from "./types";

interface ModePickerProps {
  mode: SessionMode;
  onModeChange: (mode: SessionMode) => void;
  difficulty: DifficultyFilter;
  onDifficultyChange: (difficulty: DifficultyFilter) => void;
  timed: boolean;
  onTimedChange: (timed: boolean) => void;
  fibCounts: Record<DifficultyFilter, number>;
  racCounts: Record<DifficultyFilter, number>;
  onStart: () => void;
}

const MODES: Array<{
  id: SessionMode;
  title: string;
  description: string;
  meta: string;
  icon: typeof Textbox;
}> = [
  {
    id: "fib",
    title: "Fill in the Blanks",
    description: "Satu kalimat dengan satu kata rumpang dan pembahasan instan.",
    meta: "20 dtk / soal",
    icon: Textbox,
  },
  {
    id: "rac",
    title: "Read and Complete",
    description: "Paragraf singkat dengan beberapa bagian rumpang dan ringkasan.",
    meta: "3:00 / paragraf",
    icon: Article,
  },
  {
    id: "mixed",
    title: "Campuran",
    description: "Bergantian kedua tipe soal secara acak tanpa duplikat.",
    meta: "20 dtk / 3:00",
    icon: Shuffle,
  },
];

const LEVELS: Array<{
  id: DifficultyFilter;
  title: string;
  description: string;
}> = [
  {
    id: "all",
    title: "Semua Level",
    description: "Campuran acak soal mudah, sedang, dan sulit.",
  },
  {
    id: "easy",
    title: "Mudah",
    description: "Kosakata sehari-hari yang umum dan konteks jelas.",
  },
  {
    id: "medium",
    title: "Sedang",
    description: "Kosakata kerja, teknologi, dan topik umum tingkat menengah.",
  },
  {
    id: "hard",
    title: "Sulit",
    description: "Kosakata akademik dan konteks kompleks ala ujian tinggi.",
  },
];

const MODE_LABELS: Record<SessionMode, string> = {
  fib: "Fill in the Blanks",
  rac: "Read and Complete",
  mixed: "Campuran",
};

export function ModePicker({
  mode,
  onModeChange,
  difficulty,
  onDifficultyChange,
  timed,
  onTimedChange,
  fibCounts,
  racCounts,
  onStart,
}: ModePickerProps) {
  const [step, setStep] = React.useState<"mode" | "level">("mode");

  const getCount = (targetMode: SessionMode, level: DifficultyFilter) => {
    if (targetMode === "fib") return fibCounts[level];
    if (targetMode === "rac") return racCounts[level];
    return fibCounts[level] + racCounts[level];
  };

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-4 py-10 sm:px-10 sm:py-20">
      <AnimatePresence mode="wait" initial={false}>
        {step === "mode" ? (
          <motion.div
            key="picker-mode"
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
            transition={{ duration: 0.24, ease: SMOOTH_EASE }}
            className="space-y-10"
          >
            <header className="space-y-3">
              <p className="text-xs font-medium tracking-wide text-primary">
                Latihan DET · {getCount("mixed", "all").toLocaleString("id-ID")} soal
              </p>
              <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl md:text-4xl">
                Siap latihan?
              </h1>
              <p className="max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                Pilih tipe soal Duolingo English Test untuk mulai berlatih fokus
                dengan navigasi keyboard.
              </p>
            </header>

            <section
              aria-label="Pilih tipe soal"
              className="space-y-2 border-y border-border py-4"
            >
              {MODES.map((option) => {
                const Icon = option.icon;
                const selected = mode === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => {
                      onModeChange(option.id);
                      setStep("level");
                    }}
                    className={cn(
                      "flex w-full cursor-pointer items-center justify-between gap-4 rounded-lg px-4 py-4 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      selected
                        ? "bg-secondary/70 text-foreground hover:bg-secondary"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    )}
                  >
                    <div className="flex items-start gap-4">
                      <Icon
                        weight={selected ? "fill" : "regular"}
                        className={cn(
                          "mt-0.5 size-5 shrink-0",
                          selected ? "text-primary" : "text-primary/50"
                        )}
                      />
                      <div className="space-y-0.5">
                        <div className="text-base font-medium text-foreground">
                          {option.title}
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {option.description}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-4">
                      <div className="hidden text-right font-mono text-xs text-muted-foreground tabular-nums sm:block">
                        <div>
                          {getCount(option.id, "all").toLocaleString("id-ID")} soal
                        </div>
                        <div className="text-[11px]">{option.meta}</div>
                      </div>
                      <ArrowRight className="size-4 text-primary/60" />
                    </div>
                  </button>
                );
              })}
            </section>
          </motion.div>
        ) : (
          <motion.div
            key="picker-level"
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 16 }}
            transition={{ duration: 0.24, ease: SMOOTH_EASE }}
            className="space-y-8"
          >
            <header className="space-y-2">
              <p className="text-xs font-medium tracking-wide text-primary">
                {MODE_LABELS[mode]}
              </p>
              <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl md:text-4xl">
                Pilih level kesulitan
              </h1>
            </header>

            <section
              aria-label="Pilih level kesulitan"
              className="space-y-2 border-y border-border py-4"
            >
              {LEVELS.map((level) => {
                const selected = difficulty === level.id;
                return (
                  <button
                    key={level.id}
                    type="button"
                    onClick={() => onDifficultyChange(level.id)}
                    aria-pressed={selected}
                    className={cn(
                      "flex w-full cursor-pointer items-center justify-between gap-4 rounded-lg px-4 py-3.5 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      selected
                        ? "bg-secondary text-foreground"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    )}
                  >
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2 text-base font-medium text-foreground">
                        <span>{level.title}</span>
                        {selected && (
                          <Check weight="bold" className="size-3.5 text-primary" />
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {level.description}
                      </p>
                    </div>
                    <span className="shrink-0 font-mono text-xs text-muted-foreground tabular-nums">
                      {getCount(mode, level.id).toLocaleString("id-ID")} soal
                    </span>
                  </button>
                );
              })}
            </section>

            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <label
                htmlFor="timer-toggle"
                className="flex cursor-pointer items-center gap-3"
              >
                <Switch
                  id="timer-toggle"
                  checked={timed}
                  onCheckedChange={onTimedChange}
                />
                <div className="flex items-center gap-2 text-sm text-foreground">
                  <Timer className="size-4 text-primary" />
                  <span>
                    {timed ? "Timer aktif" : "Tanpa timer"}
                  </span>
                </div>
              </label>

              <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                <Button
                  variant="secondary"
                  size="lg"
                  onClick={() => setStep("mode")}
                >
                  <ArrowLeft className="size-4" />
                  Ganti tipe soal
                </Button>
                <Button size="lg" onClick={onStart} className="px-6">
                  Mulai latihan
                  <ArrowRight className="size-4" />
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
