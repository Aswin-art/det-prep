"use client";

import * as React from "react";
import {
  ArrowRight,
  Article,
  Check,
  Shuffle,
  Textbox,
  Timer,
} from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import type { SessionMode } from "./types";

interface ModePickerProps {
  mode: SessionMode;
  onModeChange: (mode: SessionMode) => void;
  timed: boolean;
  onTimedChange: (timed: boolean) => void;
  fibCount: number;
  racCount: number;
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
    description: "One sentence with a single incomplete word and instant feedback.",
    meta: "20s / item",
    icon: Textbox,
  },
  {
    id: "rac",
    title: "Read and Complete",
    description: "Short passage with multiple inline blanks and word review.",
    meta: "3:00 / passage",
    icon: Article,
  },
  {
    id: "mixed",
    title: "Mixed",
    description: "Alternates both question types endlessly without repeats.",
    meta: "20s / 3:00",
    icon: Shuffle,
  },
];

export function ModePicker({
  mode,
  onModeChange,
  timed,
  onTimedChange,
  fibCount,
  racCount,
  onStart,
}: ModePickerProps) {
  const counts: Record<SessionMode, number> = {
    fib: fibCount,
    rac: racCount,
    mixed: fibCount + racCount,
  };

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-6 py-14 sm:px-10 sm:py-20">
      <div className="space-y-10">
        <header className="space-y-3">
          <p className="text-xs font-medium tracking-wide text-primary">
            DET Practice · Hard · {(fibCount + racCount).toLocaleString()} items
          </p>
          <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Ready to practice?
          </h1>
          <p className="max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Calm, keyboard-first drills for Fill in the Blanks and Read and
            Complete. Go at your own pace and finish whenever you want to review.
          </p>
        </header>

        <section
          aria-label="Practice mode"
          className="space-y-2 border-y border-border py-4"
        >
          {MODES.map((option) => {
            const Icon = option.icon;
            const selected = mode === option.id;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => onModeChange(option.id)}
                aria-pressed={selected}
                className={cn(
                  "flex w-full items-center justify-between gap-4 rounded-lg px-4 py-4 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  selected
                    ? "bg-secondary text-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <div className="flex items-start gap-4">
                  <Icon
                    weight={selected ? "fill" : "regular"}
                    className={cn(
                      "mt-0.5 size-5 shrink-0",
                      selected ? "text-primary" : "text-primary/45"
                    )}
                  />
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2 text-base font-medium text-foreground">
                      <span>{option.title}</span>
                      {selected && (
                        <Check weight="bold" className="size-3.5 text-primary" />
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {option.description}
                    </p>
                  </div>
                </div>

                <div className="hidden shrink-0 text-right font-mono text-xs text-muted-foreground tabular-nums sm:block">
                  <div>{counts[option.id]} items</div>
                  <div className="text-[11px]">{option.meta}</div>
                </div>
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
                {timed ? "Timed (20s / 3:00)" : "Untimed practice"}
              </span>
            </div>
          </label>

          <Button size="lg" onClick={onStart} className="px-6">
            Start practice
            <ArrowRight className="size-4" />
          </Button>
        </div>
      </div>
    </main>
  );
}
