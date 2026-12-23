"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { CheckCircle, XCircle } from "@phosphor-icons/react";
import { AnimatePresence, motion } from "motion/react";
import type { BlankResult } from "../practice-session/types";

export const RESULT_MODAL_MS = 1500;
export const SMOOTH_EASE = [0.22, 1, 0.36, 1] as const;

export function ResultModal({
  open,
  correct,
}: {
  open: boolean;
  correct: boolean;
}) {
  if (typeof document === "undefined") return null;

  // Portal avoids transformed motion ancestors trapping `position: fixed`.
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          key="result-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22, ease: SMOOTH_EASE }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/15 px-6 backdrop-blur-[2px]"
        >
          <motion.div
            key="result-modal-dialog"
            role="alertdialog"
            aria-modal="true"
            aria-live="assertive"
            aria-label={correct ? "Benar" : "Salah"}
            initial={{ opacity: 0, scale: 0.88, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: -8 }}
            transition={{ duration: 0.28, ease: SMOOTH_EASE }}
            className="flex min-w-[240px] flex-col items-center gap-3 rounded-xl border border-border bg-card px-10 py-8 shadow-xl"
          >
            <motion.div
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{
                type: "spring",
                stiffness: 420,
                damping: 22,
                delay: 0.05,
              }}
            >
              {correct ? (
                <CheckCircle weight="fill" className="size-14 text-emerald-500" />
              ) : (
                <XCircle weight="fill" className="size-14 text-rose-500" />
              )}
            </motion.div>
            <span
              className={
                correct
                  ? "text-2xl font-semibold tracking-tight text-emerald-700"
                  : "text-2xl font-semibold tracking-tight text-rose-600"
              }
            >
              {correct ? "Benar" : "Salah"}
            </span>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}

// Portal target lives outside the sliding question `motion.div` so sticky bottom stays viewport-pinned.
export function PracticeFooterPortal({
  container,
  children,
}: {
  container: HTMLElement | null;
  children: React.ReactNode;
}) {
  if (!container) return null;
  return createPortal(children, container);
}

// Per-letter diff highlighting exactly which missing characters were wrong or left blank.
export function LetterDiff({ result }: { result: BlankResult }) {
  const expectedChars = [...result.expectedMissing];
  return (
    <span className="inline-flex items-start font-mono text-sm leading-tight">
      <span className="text-muted-foreground">{result.prefix}</span>
      {expectedChars.map((expectedChar, idx) => {
        const raw = result.typedMissing[idx];
        const typed = raw && raw !== " " ? raw : "";
        const match = typed.toLowerCase() === expectedChar.toLowerCase();
        if (match) {
          return (
            <span key={idx} className="w-[1ch] text-center text-emerald-700">
              {expectedChar}
            </span>
          );
        }
        return (
          <span
            key={idx}
            className="inline-flex w-[1.15ch] flex-col items-center"
          >
            <span className="text-rose-600 line-through decoration-rose-400">
              {typed || "_"}
            </span>
            <span className="text-[11px] font-semibold text-emerald-700">
              {expectedChar}
            </span>
          </span>
        );
      })}
    </span>
  );
}
