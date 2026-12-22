"use client";

import * as React from "react";
import {
  CheckCircle,
  Clock,
  House,
  Play,
  XCircle,
} from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { formatTypedAnswer } from "../shared/blank";
import { splitFibSentence } from "../fill-in-the-blanks/logic";
import {
  computeSessionStats,
  formatClock,
  isRecordPerfect,
} from "./logic";
import type { SessionMode, SessionRecord } from "./types";

interface ReviewScreenProps {
  mode: SessionMode;
  timed: boolean;
  records: SessionRecord[];
  onMainMenu: () => void;
  onNewSession: () => void;
}

const MODE_LABELS: Record<SessionMode, string> = {
  fib: "Fill in the Blanks",
  rac: "Read and Complete",
  mixed: "Mixed",
};

export function ReviewScreen({
  mode,
  timed,
  records,
  onMainMenu,
  onNewSession,
}: ReviewScreenProps) {
  const [filter, setFilter] = React.useState<"all" | "missed">("all");
  const stats = React.useMemo(() => computeSessionStats(records), [records]);
  const missedRecords = React.useMemo(
    () => records.filter((r) => !isRecordPerfect(r)),
    [records]
  );
  const visible = filter === "missed" ? missedRecords : records;

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-10 px-6 py-12 sm:px-10 sm:py-16">
      <header className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="space-y-3">
            <p className="text-xs font-medium tracking-wide text-primary">
              Session complete · {MODE_LABELS[mode]} · {timed ? "Timed" : "Untimed"}
            </p>
            <div className="flex items-baseline gap-3">
              <h1 className="font-mono text-6xl font-semibold leading-none tracking-tight text-primary tabular-nums sm:text-7xl">
                {stats.accuracyPct}%
              </h1>
              <span className="text-base font-medium text-muted-foreground sm:text-lg">
                accuracy
              </span>
            </div>
            <p className="text-sm text-muted-foreground">
              {stats.correctBlanks} of {stats.totalBlanks} blanks correct across{" "}
              {stats.totalItems} {stats.totalItems === 1 ? "item" : "items"}.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button variant="secondary" size="lg" onClick={onMainMenu}>
              <House weight="fill" className="size-3.5" />
              Main menu
            </Button>
            <Button size="lg" onClick={onNewSession}>
              <Play weight="fill" className="size-3.5" />
              New session
            </Button>
          </div>
        </div>

        <dl className="grid grid-cols-3 gap-4 border-y border-border py-6 text-center">
          {[
            { label: "Blanks", value: `${stats.correctBlanks}/${stats.totalBlanks}` },
            { label: "Total time", value: formatClock(stats.totalTimeSec) },
            { label: "Avg / item", value: formatClock(stats.avgTimePerItemSec) },
          ].map((metric) => (
            <div key={metric.label} className="space-y-1">
              <dt className="text-xs text-muted-foreground sm:text-sm">
                {metric.label}
              </dt>
              <dd className="font-mono text-2xl font-semibold text-foreground tabular-nums sm:text-3xl">
                {metric.value}
              </dd>
            </div>
          ))}
        </dl>
      </header>

      <div className="flex items-center gap-5 text-sm">
        <button
          type="button"
          onClick={() => setFilter("all")}
          className={cn(
            "pb-1.5 transition-colors",
            filter === "all"
              ? "border-b-2 border-primary font-medium text-foreground"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          All ({records.length})
        </button>
        <button
          type="button"
          onClick={() => setFilter("missed")}
          className={cn(
            "pb-1.5 transition-colors",
            filter === "missed"
              ? "border-b-2 border-primary font-medium text-foreground"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          Needs review ({missedRecords.length})
        </button>
      </div>

      {visible.length === 0 ? (
        <p className="py-10 text-center text-sm text-muted-foreground">
          {filter === "missed"
            ? "Everything in this session was spot on."
            : "No items recorded."}
        </p>
      ) : (
        <div className="divide-y divide-border border-t border-border">
          {visible.map((record, idx) => {
            const perfect = isRecordPerfect(record);
            const itemCorrect = record.blanks.filter((b) => b.correct).length;
            return (
              <article
                key={`${record.question.item.id}-${idx}`}
                className="space-y-4 py-6"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    {perfect ? (
                      <CheckCircle
                        weight="fill"
                        className="size-4 text-emerald-600"
                      />
                    ) : record.timedOut ? (
                      <Clock weight="fill" className="size-4 text-rose-500" />
                    ) : (
                      <XCircle weight="fill" className="size-4 text-rose-500" />
                    )}
                    <h2 className="text-sm font-medium text-foreground">
                      {record.question.kind === "fib"
                        ? "Fill in the Blanks"
                        : record.question.item.title}
                    </h2>
                  </div>
                  <div className="flex items-center gap-3 font-mono text-xs text-muted-foreground tabular-nums">
                    <span>
                      {itemCorrect}/{record.blanks.length}
                    </span>
                    <span>{formatClock(record.elapsedSec)}</span>
                  </div>
                </div>

                {record.question.kind === "fib" ? (
                  <FibReviewBody
                    record={record}
                    sentenceParts={splitFibSentence(record.question.item)}
                    explanation={record.question.item.explanation}
                  />
                ) : (
                  <div className="grid grid-cols-1 gap-x-10 gap-y-2 sm:grid-cols-2">
                    {record.blanks.map((b, bIdx) => (
                      <div
                        key={bIdx}
                        className="flex items-baseline justify-between gap-3 text-sm"
                      >
                        <span className="flex items-baseline gap-2">
                          <span className="w-5 font-mono text-xs text-muted-foreground tabular-nums">
                            {bIdx + 1}.
                          </span>
                          <span
                            className={cn(
                              b.correct
                                ? "text-emerald-700"
                                : "text-rose-600 line-through decoration-rose-300"
                            )}
                          >
                            {b.correct
                              ? b.word
                              : formatTypedAnswer(b.prefix, b.typedMissing)}
                          </span>
                        </span>
                        {!b.correct && (
                          <span className="font-medium text-emerald-700">
                            {b.word}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}

function FibReviewBody({
  record,
  sentenceParts,
  explanation,
}: {
  record: SessionRecord;
  sentenceParts: [string, string];
  explanation?: string;
}) {
  const blank = record.blanks[0];
  return (
    <div className="space-y-2">
      <p className="text-[0.95rem] leading-relaxed text-foreground/95">
        {sentenceParts[0]}
        <strong className="font-semibold text-foreground underline decoration-primary/60 decoration-2 underline-offset-4">
          {blank.word}
        </strong>
        {sentenceParts[1]}
      </p>
      {!blank.correct && (
        <p className="text-xs text-muted-foreground">
          You typed{" "}
          <span className="font-mono text-rose-600 line-through">
            {formatTypedAnswer(blank.prefix, blank.typedMissing)}
          </span>
          {" · "}Correct:{" "}
          <span className="font-medium text-emerald-700">{blank.word}</span>
        </p>
      )}
      {explanation && (
        <p className="text-sm leading-relaxed text-muted-foreground">
          {explanation}
        </p>
      )}
    </div>
  );
}
