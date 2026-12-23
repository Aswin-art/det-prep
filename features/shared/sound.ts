let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctx = window.AudioContext;
  if (!Ctx) return null;
  if (!audioCtx) audioCtx = new Ctx();
  if (audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  ctx: AudioContext,
  freq: number,
  startOffset: number,
  duration: number,
  volume: number
) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(freq, ctx.currentTime + startOffset);
  gain.gain.setValueAtTime(0.0001, ctx.currentTime + startOffset);
  gain.gain.exponentialRampToValueAtTime(volume, ctx.currentTime + startOffset + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + startOffset + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(ctx.currentTime + startOffset);
  osc.stop(ctx.currentTime + startOffset + duration + 0.02);
}

export function playAnswerSound(correct: boolean): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    if (correct) {
      playTone(ctx, 523.25, 0, 0.16, 0.12); // C5
      playTone(ctx, 659.25, 0.09, 0.24, 0.12); // E5
    } else {
      playTone(ctx, 329.63, 0, 0.18, 0.1); // E4
      playTone(ctx, 261.63, 0.11, 0.28, 0.1); // C4
    }
  } catch {
    // Ignore audio errors on restricted environments.
  }
}

