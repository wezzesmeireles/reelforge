/**
 * Efeitos sonoros ORIGINAIS sintetizados em código (sem amostras de terceiros).
 * Saída: public/assets/sfx/gen-*.wav (48 kHz, mono, 16 bits). Licença: a do projeto (MIT).
 *
 *   uso: tsx scripts/generate-sfx.ts            (gera só os que faltam)
 *        tsx scripts/generate-sfx.ts --force    (regera todos)
 */
import fs from "node:fs";
import path from "node:path";
import { ensureDir, PUBLIC, writeWavMono16 } from "./lib";

const SR = 48000;
const OUT = path.join(PUBLIC, "assets", "sfx");
const force = process.argv.includes("--force");

// ---------------------------------------------------------------- utilitários de DSP
let seed = 1234567;
const rnd = () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296;
};
const noise = () => rnd() * 2 - 1;
const buf = (sec: number) => new Float32Array(Math.ceil(sec * SR));
const env = (t: number, a: number, d: number) => (t < a ? t / a : Math.exp(-(t - a) / d));

/** Filtro passa-banda RBJ com frequência variável no tempo. */
const bandpass = (x: Float32Array, freq: (t: number) => number, q: number) => {
  const y = new Float32Array(x.length);
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i++) {
    const w = (2 * Math.PI * Math.min(freq(i / SR), SR * 0.45)) / SR;
    const al = Math.sin(w) / (2 * q);
    const b0 = al, b2 = -al, a0 = 1 + al, a1 = -2 * Math.cos(w), a2 = 1 - al;
    const v = (b0 * x[i] + b2 * x2 - a1 * y1 - a2 * y2) / a0;
    x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v;
  }
  return y;
};
const lowpass = (x: Float32Array, freq: (t: number) => number) => {
  const y = new Float32Array(x.length);
  let s = 0;
  for (let i = 0; i < x.length; i++) {
    const k = 1 - Math.exp((-2 * Math.PI * freq(i / SR)) / SR);
    s += k * (x[i] - s);
    y[i] = s;
  }
  return y;
};
/** Reverb simples (Schroeder: 4 pentes + 2 passa-tudo). */
const reverb = (x: Float32Array, mix = 0.25, tail = 1.2) => {
  const out = new Float32Array(x.length + Math.ceil(tail * SR));
  out.set(x);
  const wet = new Float32Array(out.length);
  for (const [ms, g] of [[29.7, 0.8], [37.1, 0.79], [41.1, 0.77], [43.7, 0.75]] as const) {
    const d = Math.round((ms / 1000) * SR);
    const c = new Float32Array(out.length);
    for (let i = 0; i < out.length; i++) c[i] = out[i] + (i >= d ? c[i - d] * g : 0);
    for (let i = 0; i < out.length; i++) wet[i] += c[i] * 0.25;
  }
  for (const ms of [5, 1.7]) {
    const d = Math.round((ms / 1000) * SR);
    const g = 0.7;
    const prev = Float32Array.from(wet);
    for (let i = 0; i < wet.length; i++) wet[i] = -g * prev[i] + (i >= d ? prev[i - d] + g * wet[i - d] : 0);
  }
  for (let i = 0; i < out.length; i++) out[i] = out[i] * (1 - mix) + wet[i] * mix;
  return out;
};
const mixInto = (dst: Float32Array, src: Float32Array, at = 0, gain = 1) => {
  const o = Math.round(at * SR);
  for (let i = 0; i < src.length && o + i < dst.length; i++) dst[o + i] += src[i] * gain;
  return dst;
};
const save = (name: string, x: Float32Array, peakDb = -3) => {
  let peak = 0;
  for (const v of x) peak = Math.max(peak, Math.abs(v));
  const g = peak ? Math.pow(10, peakDb / 20) / peak : 1;
  const fade = Math.round(0.01 * SR);
  const s = new Int16Array(x.length);
  for (let i = 0; i < x.length; i++) {
    const f = i > x.length - fade ? (x.length - i) / fade : 1;
    s[i] = Math.max(-32768, Math.min(32767, Math.round(x[i] * g * f * 32767)));
  }
  writeWavMono16(path.join(OUT, `${name}.wav`), s, SR);
  console.log(`• ${name}.wav  ${(x.length / SR).toFixed(2)} s`);
};

// ---------------------------------------------------------------- receitas
const tone = (sec: number, f: (t: number) => number, e: (t: number) => number, shape: "sine" | "saw" | "square" = "sine") => {
  const x = buf(sec);
  let ph = 0;
  for (let i = 0; i < x.length; i++) {
    const t = i / SR;
    ph += (2 * Math.PI * f(t)) / SR;
    const p = (ph / (2 * Math.PI)) % 1;
    const v = shape === "sine" ? Math.sin(ph) : shape === "saw" ? 2 * p - 1 : p < 0.5 ? 1 : -1;
    x[i] = v * e(t);
  }
  return x;
};
const noiseBuf = (sec: number, e: (t: number) => number) => {
  const x = buf(sec);
  for (let i = 0; i < x.length; i++) x[i] = noise() * e(i / SR);
  return x;
};
const bell = (sec: number, f0: number, partials: [number, number, number][]) => {
  const x = buf(sec);
  for (const [ratio, amp, dec] of partials) mixInto(x, tone(sec, () => f0 * ratio, (t) => amp * env(t, 0.002, dec)));
  return x;
};

const RECIPES: Record<string, () => Float32Array> = {
  // dinheiro
  "gen-coin": () => {
    const c = () => bell(0.6, 2600, [[1, 1, 0.12], [1.51, 0.6, 0.08], [2.76, 0.35, 0.05]]);
    return reverb(mixInto(mixInto(buf(0.8), c()), c(), 0.09, 0.8), 0.18, 0.5);
  },
  "gen-cash": () => {
    const x = buf(1.3);
    mixInto(x, bandpass(noiseBuf(0.08, (t) => env(t, 0.001, 0.02)), () => 3000, 1.2), 0, 0.9);
    mixInto(x, bell(1.2, 1568, [[1, 1, 0.35], [2.01, 0.5, 0.25], [3.02, 0.3, 0.18], [4.2, 0.15, 0.1]]), 0.06);
    mixInto(x, bell(1.0, 2093, [[1, 0.8, 0.3], [2.0, 0.4, 0.2]]), 0.12);
    return reverb(x, 0.2, 0.6);
  },
  // impactos
  "gen-stamp": () => {
    const x = buf(0.7);
    mixInto(x, tone(0.6, (t) => 95 - 45 * Math.min(1, t / 0.12), (t) => env(t, 0.002, 0.09)), 0, 1);
    mixInto(x, lowpass(noiseBuf(0.15, (t) => env(t, 0.001, 0.025)), () => 2500), 0, 0.8);
    return reverb(x, 0.12, 0.4);
  },
  "gen-impact-3d": () => {
    const x = buf(2.2);
    mixInto(x, tone(2, (t) => 70 * Math.exp(-t * 1.4) + 28, (t) => env(t, 0.004, 0.45)), 0, 1);
    mixInto(x, lowpass(noiseBuf(1.2, (t) => env(t, 0.002, 0.18)), (t) => 4000 * Math.exp(-t * 4) + 200), 0, 0.9);
    mixInto(x, tone(1.5, () => 41, (t) => env(t, 0.01, 0.6), "saw"), 0, 0.25);
    return reverb(x, 0.3, 1.6);
  },
  "gen-sub-drop": () => tone(1.4, (t) => 110 * Math.exp(-t * 2.2) + 26, (t) => env(t, 0.01, 0.5)),
  "gen-braam": () => {
    const x = buf(2.6);
    for (const det of [0.995, 1, 1.006, 2.003]) mixInto(x, lowpass(tone(2.6, () => 55 * det, (t) => (t < 0.25 ? t / 0.25 : Math.exp(-(t - 0.25) / 0.9)), "saw"), (t) => 900 * Math.exp(-t * 0.8) + 150), 0, det > 2 ? 0.3 : 0.5);
    return reverb(x, 0.3, 1.5);
  },
  // movimento
  "gen-swoosh-up": () => bandpass(noiseBuf(0.7, (t) => Math.sin(Math.PI * Math.min(1, t / 0.7)) ** 2), (t) => 300 * Math.pow(20, t / 0.7), 2.5),
  "gen-swoosh-down": () => bandpass(noiseBuf(0.7, (t) => Math.sin(Math.PI * Math.min(1, t / 0.7)) ** 2), (t) => 6000 * Math.pow(1 / 20, t / 0.7), 2.5),
  "gen-whoosh-3d": () => {
    const d = 1.2;
    const x = bandpass(noiseBuf(d, (t) => Math.pow(Math.sin(Math.PI * (t / d)), 3)), (t) => 400 + 3200 * Math.sin(Math.PI * (t / d)), 1.6);
    mixInto(x, tone(d, (t) => 80 + 60 * Math.sin(Math.PI * (t / d)), (t) => 0.4 * Math.pow(Math.sin(Math.PI * (t / d)), 2)), 0, 1);
    return reverb(x, 0.2, 0.8);
  },
  "gen-riser": () => {
    const d = 2.2;
    const x = bandpass(noiseBuf(d, (t) => Math.pow(t / d, 2)), (t) => 500 + 7000 * Math.pow(t / d, 2), 1.4);
    mixInto(x, tone(d, (t) => 200 * Math.pow(4, t / d), (t) => 0.35 * Math.pow(t / d, 2)), 0, 1);
    return x;
  },
  // interface e tensão
  "gen-tick": () => bandpass(noiseBuf(0.05, (t) => env(t, 0.0005, 0.008)), () => 2200, 6),
  "gen-clock": () => {
    const x = buf(4);
    for (let i = 0; i < 8; i++) mixInto(x, bandpass(noiseBuf(0.05, (t) => env(t, 0.0005, 0.008)), () => (i % 2 ? 1700 : 2300), 6), i * 0.5);
    return x;
  },
  "gen-heartbeat": () => {
    const x = buf(1.6);
    const thump = (f: number) => tone(0.25, (t) => f - 20 * Math.min(1, t / 0.08), (t) => env(t, 0.005, 0.05));
    mixInto(x, thump(60), 0, 1); mixInto(x, thump(52), 0.22, 0.75);
    mixInto(x, thump(60), 0.8, 1); mixInto(x, thump(52), 1.02, 0.75);
    return lowpass(x, () => 400);
  },
  "gen-buzz": () => {
    const x = buf(1.1);
    for (const at of [0, 0.55]) mixInto(x, lowpass(tone(0.38, () => 170, (t) => (t < 0.02 ? t / 0.02 : t > 0.34 ? (0.38 - t) / 0.04 : 1), "square"), () => 900), at, 0.8);
    return x;
  },
  "gen-success": () => {
    const x = buf(1.2);
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => mixInto(x, bell(0.7, f, [[1, 1, 0.18], [2, 0.3, 0.1]]), i * 0.075));
    return reverb(x, 0.22, 0.6);
  },
  "gen-fail": () => {
    const x = buf(1.0);
    mixInto(x, lowpass(tone(0.3, () => 392, (t) => env(t, 0.005, 0.12), "saw"), () => 1800), 0);
    mixInto(x, lowpass(tone(0.6, (t) => 311 - 40 * Math.min(1, t / 0.5), (t) => env(t, 0.005, 0.25), "saw"), () => 1500), 0.22);
    return reverb(x, 0.15, 0.4);
  },
  "gen-lock": () => {
    const x = buf(0.5);
    mixInto(x, bandpass(noiseBuf(0.04, (t) => env(t, 0.0005, 0.006)), () => 3500, 4), 0, 1);
    mixInto(x, bandpass(noiseBuf(0.06, (t) => env(t, 0.0005, 0.01)), () => 1400, 3), 0.07, 1);
    mixInto(x, tone(0.2, () => 140, (t) => env(t, 0.002, 0.04)), 0.07, 0.6);
    return x;
  },
  "gen-paper": () => {
    const x = buf(0.5);
    for (let i = 0; i < 14; i++) mixInto(x, bandpass(noiseBuf(0.04, (t) => env(t, 0.001, 0.01)), () => 2500 + rnd() * 3000, 1.5), 0.03 + i * 0.022 + rnd() * 0.01, 0.4 + rnd() * 0.6);
    return x;
  },
  "gen-glitch": () => {
    const x = buf(0.45);
    for (let i = 0; i < 9; i++) {
      const f = 200 + rnd() * 2400;
      mixInto(x, tone(0.035, () => f, () => 1, "square"), i * 0.045, 0.5);
    }
    return lowpass(x, () => 5000);
  },
};

ensureDir(OUT);
for (const [name, fn] of Object.entries(RECIPES)) {
  if (!force && fs.existsSync(path.join(OUT, `${name}.wav`))) continue;
  save(name, fn());
}
console.log(`✔ ${Object.keys(RECIPES).length} efeitos em ${path.relative(process.cwd(), OUT)}`);
