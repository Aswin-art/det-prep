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
import type { DifficultyFilter, SessionMode, SessionRecord } from "./types";

interface ReviewScreenProps {
  mode: SessionMode;
  difficulty: DifficultyFilter;
  timed: boolean;
  records: SessionRecord[];
  onMainMenu: () => void;
  onNewSession: () => void;
}

const MODE_LABELS: Record<SessionMode, string> = {
  fib: "Fill in the Blanks",
  rac: "Read and Complete",
  mixed: "Campuran",
};

const LEVEL_LABELS: Record<DifficultyFilter, string> = {
  all: "Semua Level",
  easy: "Mudah",
  medium: "Sedang",
  hard: "Sulit",
};

export function ReviewScreen({
  mode,
  difficulty,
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
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-4 py-8 sm:gap-10 sm:px-10 sm:py-16">
      <header className="space-y-8">
        {/* Hero: only the main result number at top */}
        <div className="space-y-3 text-center">
          <p className="text-xs font-medium tracking-wide text-primary">
            Sesi selesai · {MODE_LABELS[mode]} · {LEVEL_LABELS[difficulty]} ·{" "}
            {timed ? "Timer" : "Tanpa timer"}
          </p>
          <div className="flex items-baseline justify-center gap-3">
            <h1 className="font-mono text-5xl font-semibold leading-none tracking-tight text-primary tabular-nums sm:text-6xl md:text-7xl">
              {stats.accuracyPct}%
            </h1>
            <span className="text-base font-medium text-muted-foreground sm:text-lg">
              akurasi
            </span>
          </div>
          <p className="text-sm text-muted-foreground">
            {stats.correctBlanks} dari {stats.totalBlanks} bagian benar dari{" "}
            {stats.totalItems} soal.
          </p>
        </div>

        <dl className="grid grid-cols-3 gap-2 border-y border-border py-5 text-center sm:gap-4 sm:py-6">
          {[
            {
              label: "Blank benar",
              value: `${stats.correctBlanks}/${stats.totalBlanks}`,
            },
            { label: "Total waktu", value: formatClock(stats.totalTimeSec) },
            {
              label: "Rata-rata / soal",
              value: formatClock(stats.avgTimePerItemSec),
            },
          ].map((metric) => (
            <div key={metric.label} className="space-y-1">
              <dt className="text-[11px] text-muted-foreground sm:text-sm">
                {metric.label}
              </dt>
              <dd className="font-mono text-lg font-semibold text-foreground tabular-nums sm:text-2xl md:text-3xl">
                {metric.value}
              </dd>
            </div>
          ))}
        </dl>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <Button variant="secondary" size="lg" onClick={onMainMenu}>
            <House weight="fill" className="size-3.5" />
            Menu utama
          </Button>
          <Button size="lg" onClick={onNewSession}>
            <Play weight="fill" className="size-3.5" />
            Sesi baru
          </Button>
        </div>
      </header>

      <div className="flex items-center gap-5 text-sm">
        <button
          type="button"
          onClick={() => setFilter("all")}
          className={cn(
            "cursor-pointer pb-1.5 transition-colors",
            filter === "all"
              ? "border-b-2 border-primary font-medium text-foreground"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          Semua ({records.length})
        </button>
        <button
          type="button"
          onClick={() => setFilter("missed")}
          className={cn(
            "cursor-pointer pb-1.5 transition-colors",
            filter === "missed"
              ? "border-b-2 border-primary font-medium text-foreground"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          Perlu ditinjau ({missedRecords.length})
        </button>
      </div>

      {visible.length === 0 ? (
        <p className="py-10 text-center text-sm text-muted-foreground">
          {filter === "missed"
            ? "Semua jawaban di sesi ini benar."
            : "Belum ada soal yang dikerjakan."}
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
          Kamu ketik{" "}
          <span className="font-mono text-rose-600 line-through">
            {formatTypedAnswer(blank.prefix, blank.typedMissing)}
          </span>
          {" · "}Benar:{" "}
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
