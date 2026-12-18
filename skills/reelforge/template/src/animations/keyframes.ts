import { spring, SpringConfig } from "remotion";

export type Key<T> = { at: number; v: T };

const DEFAULT: Partial<SpringConfig> = { damping: 15, stiffness: 120, mass: 0.8 };

/** Interpola números por soma de molas entre keyframes (movimento orgânico, com leve overshoot). */
export const springKeys = (frame: number, fps: number, keys: Key<number>[], cfg = DEFAULT) => {
  if (!keys.length) return 0;
  let v = keys[0].v;
  for (let i = 1; i < keys.length; i++) {
    const p = spring({ frame: frame - keys[i].at, fps, config: cfg });
    v += (keys[i].v - keys[i - 1].v) * p;
  }
  return v;
};

/** Mesmo que springKeys, para objetos de números (ex.: expressão facial, posição da mão). */
export const springKeysObj = <T extends Record<string, number>>(frame: number, fps: number, keys: Key<T>[], cfg = DEFAULT): T => {
  const out = { ...keys[0].v } as Record<string, number>;
  for (let i = 1; i < keys.length; i++) {
    const p = spring({ frame: frame - keys[i].at, fps, config: cfg });
    for (const k of Object.keys(out)) out[k] += ((keys[i].v as Record<string, number>)[k] - (keys[i - 1].v as Record<string, number>)[k]) * p;
  }
  return out as T;
};

/** Valor discreto vigente (ex.: tela do celular). */
export const stepKeys = <T,>(frame: number, keys: Key<T>[]): T => {
  let v = keys[0].v;
  for (const k of keys) if (frame >= k.at) v = k.v;
  return v;
};
