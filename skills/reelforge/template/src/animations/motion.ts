import { Easing, interpolate, spring, SpringConfig } from "remotion";

export const SPRINGS = {
  snappy: { damping: 16, stiffness: 180, mass: 0.7 } as Partial<SpringConfig>,
  smooth: { damping: 22, stiffness: 90, mass: 1 } as Partial<SpringConfig>,
  bouncy: { damping: 10, stiffness: 160, mass: 0.8 } as Partial<SpringConfig>,
  slam: { damping: 13, stiffness: 260, mass: 0.9 } as Partial<SpringConfig>,
};

export const enter = (frame: number, fps: number, at: number, cfg: Partial<SpringConfig> = SPRINGS.snappy) =>
  spring({ frame: frame - at, fps, config: cfg });

/** 0→1 entrando em `at`, 1→0 saindo em `outAt` (ambos em frames). */
export const inOut = (frame: number, fps: number, at: number, outAt: number, cfg: Partial<SpringConfig> = SPRINGS.snappy) =>
  Math.max(0, spring({ frame: frame - at, fps, config: cfg }) - spring({ frame: frame - outAt, fps, config: SPRINGS.smooth }));

export const ease = (frame: number, input: [number, number], output: [number, number], easing = Easing.bezier(0.33, 0, 0.2, 1)) =>
  interpolate(frame, input, output, { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing });

/** Desfoque de movimento aproximado a partir da velocidade de uma mola. */
export const motionBlur = (v: number, prev: number, k = 40) => Math.min(14, Math.abs(v - prev) * k);
