"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface CharBoxesProps {
  prefix: string;
  length: number;
  value: string;
  onChange: (nextValue: string) => void;
  status: "answering" | "submitted";
  expected?: string;
  autoFocus?: boolean;
  disabled?: boolean;
  size?: "lg" | "inline";
  ariaLabelPrefix?: string;
  registerInput?: (index: number, el: HTMLInputElement | null) => void;
  onAdvanceBlank?: () => void;
  onRetreatBlank?: () => void;
  onEnter?: () => void;
}

function toCells(value: string, length: number): string[] {
  return Array.from({ length }, (_, idx) => {
    const ch = value[idx];
    return ch && ch !== " " ? ch : "";
  });
}

function fromCells(cells: string[]): string {
  return cells.map((ch) => (ch ? ch : " ")).join("");
}

export function CharBoxes({
  prefix,
  length,
  value,
  onChange,
  status,
  expected = "",
  autoFocus = false,
  disabled = false,
  size = "inline",
  ariaLabelPrefix = "Blank",
  registerInput,
  onAdvanceBlank,
  onRetreatBlank,
  onEnter,
}: CharBoxesProps) {
  const localRefs = React.useRef<Array<HTMLInputElement | null>>([]);
  const cells = toCells(value, length);
  const isSubmitted = status === "submitted";
  const allCorrect =
    isSubmitted && value.toLowerCase() === expected.toLowerCase();

  const focusCell = (index: number) => {
    localRefs.current[index]?.focus();
  };

  const setCell = (index: number, char: string) => {
    const next = [...cells];
    next[index] = char.toLowerCase();
    onChange(fromCells(next));
  };

  const advanceFrom = (index: number) => {
    if (index + 1 < length) {
      focusCell(index + 1);
    } else {
      onAdvanceBlank?.();
    }
  };

  const retreatFrom = (index: number) => {
    if (index > 0) {
      focusCell(index - 1);
    } else {
      onRetreatBlank?.();
    }
  };

  const handleKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (disabled || isSubmitted) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;

    if (e.key === "Backspace") {
      e.preventDefault();
      if (cells[index]) {
        setCell(index, "");
      } else {
        const target = index - 1;
        if (target >= 0) {
          const next = [...cells];
          next[target] = "";
          onChange(fromCells(next));
          focusCell(target);
        } else {
          onRetreatBlank?.();
        }
      }
      return;
    }

    if (e.key === "ArrowLeft") {
      e.preventDefault();
      retreatFrom(index);
      return;
    }

    if (e.key === "ArrowRight") {
      e.preventDefault();
      advanceFrom(index);
      return;
    }

    if (e.key === "Tab") {
      if (e.shiftKey && onRetreatBlank) {
        e.preventDefault();
        onRetreatBlank();
      } else if (!e.shiftKey && onAdvanceBlank) {
        e.preventDefault();
        onAdvanceBlank();
      }
      return;
    }

    if (e.key === "Enter") {
      e.preventDefault();
      // Stop the submitting Enter keypress from bubbling to the post-submit window listener.
      e.stopPropagation();
      onEnter?.();
      return;
    }

    // Re-typing the exact same letter won't trigger onChange, so advance manually.
    if (
      /^[a-zA-Z]$/.test(e.key) &&
      cells[index] &&
      cells[index].toLowerCase() === e.key.toLowerCase()
    ) {
      e.preventDefault();
      advanceFrom(index);
    }
  };

  const handleChange = (
    index: number,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    if (disabled || isSubmitted) return;
    const raw = e.target.value.replace(/[^a-zA-Z]/g, "");
    if (!raw) {
      setCell(index, "");
      return;
    }
    const letter = raw[raw.length - 1];
    setCell(index, letter);
    advanceFrom(index);
  };

  const handlePaste = (
    index: number,
    e: React.ClipboardEvent<HTMLInputElement>
  ) => {
    if (disabled || isSubmitted) return;
    const text = e.clipboardData.getData("text").replace(/[^a-zA-Z]/g, "");
    if (!text) return;
    e.preventDefault();
    const next = [...cells];
    let cursor = index;
    for (const ch of text) {
      if (cursor >= length) break;
      next[cursor] = ch.toLowerCase();
      cursor++;
    }
    onChange(fromCells(next));
    if (cursor < length) {
      focusCell(cursor);
    } else if (onAdvanceBlank) {
      onAdvanceBlank();
    } else {
      focusCell(length - 1);
    }
  };

  const slotSizeClass =
    size === "lg"
      ? "h-8 w-[1.12rem] text-base sm:h-10 sm:w-[1.5rem] sm:text-xl md:h-11 md:w-[1.7rem] md:text-2xl"
      : "h-6 w-[0.88rem] text-[0.875rem] sm:h-[1.75rem] sm:w-[1.05rem] sm:text-[0.95rem] md:h-[1.85rem] md:w-[1.15rem] md:text-[1.02rem]";

  return (
    <span className="inline-flex max-w-full items-baseline whitespace-nowrap align-baseline">
      <span
        className={cn(
          "font-medium text-foreground",
          size === "lg"
            ? "mr-px text-[1.1875rem] sm:text-2xl md:text-[1.75rem]"
            : "mr-[1px] text-[0.95rem] sm:text-[1.0625rem] md:text-[1.125rem]"
        )}
      >
        {prefix}
      </span>
      <span
        className={cn(
          "inline-flex items-baseline align-baseline",
          size === "lg" ? "gap-[2px] sm:gap-[4px]" : "gap-[1.5px] sm:gap-[2px]"
        )}
      >
        {cells.map((char, idx) => {
          const expectedChar = expected[idx]?.toLowerCase() ?? "";
          const charCorrect =
            isSubmitted && char.toLowerCase() === expectedChar;
          return (
            <input
              key={idx}
              ref={(el) => {
                localRefs.current[idx] = el;
                registerInput?.(idx, el);
              }}
              type="text"
              inputMode="text"
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              autoFocus={autoFocus && idx === 0}
              disabled={disabled || isSubmitted}
              aria-label={`${ariaLabelPrefix}, letter ${idx + 1} of ${length}`}
              aria-invalid={isSubmitted ? !charCorrect : undefined}
              value={char}
              onFocus={(e) => e.currentTarget.select()}
              onKeyDown={(e) => handleKeyDown(idx, e)}
              onChange={(e) => handleChange(idx, e)}
              onPaste={(e) => handlePaste(idx, e)}
              className={cn(
                "rounded-t-sm border-0 border-b-2 bg-transparent pb-0.5 text-center font-mono font-medium lowercase caret-transparent transition-colors outline-none",
                slotSizeClass,
                !isSubmitted && [
                  char
                    ? "border-primary text-foreground"
                    : "border-input text-foreground",
                  "focus:border-primary focus:bg-secondary",
                ],
                isSubmitted &&
                  allCorrect &&
                  "border-emerald-500 text-emerald-700",
                isSubmitted &&
                  !allCorrect &&
                  charCorrect &&
                  "border-emerald-400 text-emerald-700",
                isSubmitted &&
                  !allCorrect &&
                  !charCorrect &&
                  "border-rose-400 bg-rose-50/90 text-rose-700"
              )}
            />
          );
        })}
      </span>
    </span>
  );
}
