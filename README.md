# DET Practice

Minimal, keyboard-first web app inspired by the **Duolingo English Test (DET)** for practicing **Fill in the Blanks** and **Read and Complete**. Static local data only — no database, no auth, no `localStorage`.

## Features

- **Fill in the Blanks** — 1 sentence, 1 incomplete word, 20s timer (or untimed), full sentence + letter-by-letter diff + explanation.
- **Read and Complete** — C-Test passage with inline underline slots, 3:00 timer (or untimed), full passage + mistake breakdown.
- **Mixed mode** — Alternates both types in an endless randomized queue (no repeats until exhausted).
- **Feedback flow** — Centered `Correct` / `Incorrect` modal (`1.5s`) → smooth transition into the full answer & mistake diff (`motion/react`).
- **Session review** — Accuracy hero metric, blanks/total time/avg time, `All` vs `Needs review` filter, `Main menu` & `New session`.

## Controls

| Key | Action |
| --- | --- |
| Typing | Fill letter & auto-advance (flows across blanks in RAC) |
| `←` / `→` / `Backspace` | Move / delete across slots & blanks |
| `Tab` / `Shift+Tab` | Jump between blanks (RAC) |
| `Enter` | Submit (FIB) / next blank or submit on last (RAC) / next question after explanation |
| `Ctrl+Enter` | Submit anytime (RAC) |

## Dataset

Located in [`data/`](data/), split by question type and difficulty:
- `fill-in-the-blanks/{easy,medium,hard}.json` — **1,500 items** (`500` each, all with explanations)
- `read-and-complete/{easy,medium,hard}.json` — **1,500 passages** (`500` each, `180s` default)

## Structure (Vertical Slice)

```text
app/                         # Entry page, layout, deep-navy / sky-blue theme tokens
components/ui/               # shadcn/ui primitives (@base-ui/react)
data/                        # Local JSON datasets + types
features/
  fill-in-the-blanks/        # FIB card + sentence split/grade logic
  read-and-complete/         # RAC card + part indexing/grade logic
  practice-session/          # Mode picker, session shell, timer hook, review screen
  shared/                    # Underline char inputs, ResultModal, LetterDiff, blank helpers
  self-check.ts              # Assert-based checks for core grading & deck logic
```

## Stack & Commands

Next.js 16 (App Router, Turbopack) · React 19 · TypeScript · Tailwind CSS v4 · shadcn/ui · `motion` · Phosphor Icons.

```bash
pnpm install
pnpm dev       # http://localhost:3000
pnpm build     # Production build
pnpm lint      # ESLint
```
