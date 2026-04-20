import { useCallback, useRef } from "react";

const createOscillatorSound = (
  ctx: AudioContext,
  freq: number,
  duration: number,
  type: OscillatorType = "sine",
  volume: number = 0.03
) => {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime);
  gain.gain.setValueAtTime(volume, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + duration);
};

export function useSoundEffects() {
  const ctxRef = useRef<AudioContext | null>(null);

  const getCtx = useCallback(() => {
    if (!ctxRef.current) {
      ctxRef.current = new AudioContext();
    }
    return ctxRef.current;
  }, []);

  const playHover = useCallback(() => {
    try {
      const ctx = getCtx();
      createOscillatorSound(ctx, 800, 0.08, "sine", 0.02);
    } catch {}
  }, [getCtx]);

  const playClick = useCallback(() => {
    try {
      const ctx = getCtx();
      createOscillatorSound(ctx, 600, 0.1, "triangle", 0.03);
      setTimeout(() => createOscillatorSound(ctx, 900, 0.08, "sine", 0.02), 50);
    } catch {}
  }, [getCtx]);

  return { playHover, playClick };
}
