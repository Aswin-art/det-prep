"use client";

import * as React from "react";

interface UseQuestionTimerOptions {
  limitSec: number;
  timed: boolean;
  running: boolean;
  onExpire: (elapsedSec: number) => void;
}

// Expects caller to mount a fresh instance per question via React `key`.
export function useQuestionTimer({
  limitSec,
  timed,
  running,
  onExpire,
}: UseQuestionTimerOptions) {
  const [startMs] = React.useState(() => Date.now());
  const [elapsedSec, setElapsedSec] = React.useState(0);
  const expiredRef = React.useRef(false);
  const onExpireRef = React.useRef(onExpire);

  React.useEffect(() => {
    onExpireRef.current = onExpire;
  }, [onExpire]);

  React.useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      const elapsed = Math.floor((Date.now() - startMs) / 1000);
      if (timed && elapsed >= limitSec) {
        setElapsedSec(limitSec);
        if (!expiredRef.current) {
          expiredRef.current = true;
          onExpireRef.current(limitSec);
        }
        return;
      }
      setElapsedSec(elapsed);
    }, 250);
    return () => window.clearInterval(id);
  }, [running, timed, limitSec, startMs]);

  const remainingSec = Math.max(0, limitSec - elapsedSec);
  const progressPct = timed
    ? Math.max(0, Math.min(100, (remainingSec / limitSec) * 100))
    : 0;

  return { elapsedSec, remainingSec, progressPct };
}
