/**
 * Trilha instrumental ORIGINAL gerada por síntese (sem samples de terceiros),
 * estruturada a partir da timeline: suspense (gancho) → promessa → tensão
 * crescente → autoridade → resolução. Saída: public/assets/music/trilha.wav
 * (48 kHz, estéreo, 16-bit). Sem custos nem licenças externas.
 */
import fs from "node:fs";
import path from "node:path";
import { ensureDir, getSlug, readJson, ROOT, sha, videoPaths } from "./lib";

type TL = { durationSec: number; scenes: { id: string; start: number; end: number; words: { text: string; start: number }[] }[] };
const SLUG = getSlug();
const P = videoPaths(SLUG);
const tl = readJson<TL>(P.timeline);
const SR = 48000;
const TAIL = 1.2;
const DUR = tl.durationSec + TAIL + 0.5;
const N = Math.ceil(DUR * SR);
const out = P.music;
const stamp = path.join(ROOT, "cache", `music-${SLUG}.hash`);
const key = sha({ tl: tl.scenes.map((s) => [s.id, s.start, s.end]), DUR, v: 3 });
if (fs.existsSync(out) && fs.existsSync(stamp) && fs.readFileSync(stamp, "utf8") === key) {
  console.log("• trilha: cache");
  process.exit(0);
}

const L = new Float32Array(N);
const R = new Float32Array(N);
const padBusL = new Float32Array(N);
const padBusR = new Float32Array(N);

// seções musicais pela ORDEM das cenas (o template usa 6 cenas: gancho, contexto, virada, explicação, orientação, encerramento)
if (tl.scenes.length !== 6) console.warn("⚠ a trilha foi pensada para 6 cenas; seções extras usam o último acorde.");
const at = (i: number) => tl.scenes[Math.min(i, tl.scenes.length - 1)];
const midi = (m: number) => 440 * Math.pow(2, (m - 69) / 12);
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const smooth = (t: number, a: number, b: number) => {
  const x = clamp((t - a) / (b - a));
  return x * x * (3 - 2 * x);
};

// ---------- seções (s) ----------
const S = {
  s1: [0, at(1).start],
  s2: [at(1).start, at(2).start],
  s3: [at(2).start, at(3).start],
  s4: [at(3).start, at(4).start],
  s5: [at(4).start, at(5).start],
  s6: [at(5).start, DUR],
} as const;
const masT = (() => {
  const w = at(2).words.find((x) => /^mas/i.test(x.text));
  return w ? w.start : (S.s3[0] + S.s3[1]) / 2;
})();

// progressão por seção: [início, fim, acordes (midi)]
type Chord = number[];
const Dm: Chord = [50, 57, 62, 65];
const Bb: Chord = [46, 53, 62, 65];
const F: Chord = [41, 53, 60, 65];
const C: Chord = [48, 55, 60, 64];
const Gm: Chord = [43, 55, 62, 67];
const DmAdd9: Chord = [50, 57, 64, 65];
const EbTension: Chord = [51, 58, 62, 65];

const plan: { a: number; b: number; chord: Chord; gain: number; bright: number }[] = [];
const split = (a: number, b: number, chords: Chord[], gain: number, bright: number) => {
  const step = (b - a) / chords.length;
  chords.forEach((c, i) => plan.push({ a: a + i * step, b: a + (i + 1) * step, chord: c, gain, bright }));
};
split(S.s1[0], S.s1[1], [Dm], 0.9, 0.35);
split(S.s2[0], S.s2[1], [Bb, F], 0.75, 0.6);
split(S.s3[0], masT, [Dm], 0.8, 0.45);
split(masT, S.s3[1], [EbTension, Dm], 0.95, 0.3);
split(S.s4[0], S.s4[1], [Dm, Bb, F, C], 0.85, 0.5);
split(S.s5[0], S.s5[1], [Gm, Bb, F, C], 0.75, 0.55);
split(S.s6[0], S.s6[1], [F, DmAdd9], 0.85, 0.5);

// ---------- pad (saws com poucos harmônicos, desafinados) ----------
for (const seg of plan) {
  const a = Math.max(0, Math.floor((seg.a - 0.4) * SR));
  const b = Math.min(N, Math.floor((seg.b + 0.6) * SR));
  const harmonics = Math.round(3 + seg.bright * 7);
  seg.chord.forEach((m, vi) => {
    [-0.07, 0, 0.06].forEach((det, di) => {
      const f = midi(m + det);
      let ph = (vi * 0.37 + di * 0.21) % 1;
      const pan = (di - 1) * 0.6;
      for (let i = a; i < b; i++) {
        const t = i / SR;
        const env = smooth(t, seg.a - 0.4, seg.a + 0.5) * (1 - smooth(t, seg.b, seg.b + 0.6));
        if (env <= 0) { ph += f / SR; continue; }
        let v = 0;
        for (let k = 1; k <= harmonics; k++) v += Math.sin(2 * Math.PI * k * ph) / (k * (1 + k * 0.15));
        ph += f / SR;
        const lfo = 0.85 + 0.15 * Math.sin(2 * Math.PI * 0.13 * t + vi);
        const s = v * env * lfo * seg.gain * 0.018 * (m < 48 ? 1.3 : 1);
        padBusL[i] += s * (1 - pan) * 0.5;
        padBusR[i] += s * (1 + pan) * 0.5;
      }
    });
  });
}

// ---------- sub-bass e pulsos ----------
const bpm = 84;
const beat = 60 / bpm;
for (const seg of plan) {
  const root = midi(seg.chord[0] - 12);
  const a = Math.floor(seg.a * SR);
  const b = Math.min(N, Math.floor(seg.b * SR));
  for (let i = a; i < b; i++) {
    const t = i / SR;
    const bt = ((t - seg.a) % beat) / beat;
    const pulse = Math.exp(-bt * 5) * 0.6 + 0.4;
    const s = Math.sin(2 * Math.PI * root * t) * 0.09 * pulse * smooth(t, seg.a, seg.a + 0.3) * (1 - smooth(t, seg.b - 0.05, seg.b + 0.05));
    L[i] += s;
    R[i] += s;
  }
}

// ---------- tique-taque (tensão) nas seções 3 e 5 ----------
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
const tick = (t0: number, gain: number, tone = 1) => {
  const a = Math.floor(t0 * SR);
  let lp = 0;
  for (let i = 0; i < SR * 0.06 && a + i < N; i++) {
    const n = rnd();
    lp = lp + (n - lp) * (0.35 * tone);
    const s = (n - lp) * Math.exp(-i / (SR * 0.012)) * gain;
    L[a + i] += s * 0.9;
    R[a + i] += s * 1.1;
  }
};
for (let t = S.s3[0]; t < S.s3[1]; t += beat / 2) {
  const inten = 0.025 + 0.05 * smooth(t, masT, S.s3[1]);
  tick(t, inten);
  if (t > masT) tick(t + beat / 4, inten * 0.6);
}
for (let t = S.s5[0]; t < S.s5[1]; t += beat / 2) tick(t, 0.03, 0.8);

// ---------- riser de ruído filtrado antes da explicação ----------
{
  const a = Math.floor(masT * SR);
  const b = Math.floor(S.s3[1] * SR);
  let lp = 0;
  for (let i = a; i < b; i++) {
    const t = i / SR;
    const x = smooth(t, masT, S.s3[1]);
    lp = lp + (rnd() - lp) * (0.02 + x * 0.25);
    const s = lp * x * x * 0.12;
    L[i] += s;
    R[i] += s;
  }
}

// ---------- tímpano/boom nas entradas de seção ----------
const boom = (t0: number, gain: number) => {
  const a = Math.floor(t0 * SR);
  let ph = 0;
  for (let i = 0; i < SR * 1.6 && a + i < N; i++) {
    const t = i / SR;
    const f = 38 + 60 * Math.exp(-t * 9);
    ph += f / SR;
    const s = Math.sin(2 * Math.PI * ph) * Math.exp(-t * 2.6) * gain;
    L[a + i] += s;
    R[a + i] += s;
  }
};
boom(0.02, 0.5);
boom(S.s4[0], 0.45);
boom(S.s6[0], 0.35);

// ---------- arpejo "sedutor" na promessa ----------
{
  const notes = [74, 77, 81, 77, 72, 77, 81, 84];
  let k = 0;
  for (let t = S.s2[0] + 0.1; t < S.s2[1] - 0.2; t += beat / 2, k++) {
    const f = midi(notes[k % notes.length]);
    const a = Math.floor(t * SR);
    for (let i = 0; i < SR * 0.7 && a + i < N; i++) {
      const tt = i / SR;
      const s = (Math.sin(2 * Math.PI * f * tt) + 0.3 * Math.sin(4 * Math.PI * f * tt)) * Math.exp(-tt * 5) * 0.035;
      padBusL[a + i] += s * (k % 2 ? 0.7 : 1.3) * 0.5;
      padBusR[a + i] += s * (k % 2 ? 1.3 : 0.7) * 0.5;
    }
  }
}

// ---------- reverb Schroeder no barramento de pad ----------
const reverb = (inp: Float32Array, combs: number[], aps: number[]) => {
  const o = new Float32Array(N);
  for (const d of combs) {
    const buf = new Float32Array(d);
    let idx = 0;
    let lp = 0;
    for (let i = 0; i < N; i++) {
      const y = buf[idx];
      lp = y * 0.6 + lp * 0.4;
      buf[idx] = inp[i] + lp * 0.84;
      o[i] += y / combs.length;
      idx = (idx + 1) % d;
    }
  }
  for (const d of aps) {
    const buf = new Float32Array(d);
    let idx = 0;
    for (let i = 0; i < N; i++) {
      const b = buf[idx];
      const y = -o[i] + b;
      buf[idx] = o[i] + b * 0.5;
      o[i] = y;
      idx = (idx + 1) % d;
    }
  }
  return o;
};
const scale = SR / 44100;
const rvL = reverb(padBusL, [1557, 1617, 1491, 1422].map((x) => Math.round(x * scale * 1.6)), [225, 556].map((x) => Math.round(x * scale)));
const rvR = reverb(padBusR, [1277, 1356, 1188, 1116].map((x) => Math.round(x * scale * 1.6)), [341, 441].map((x) => Math.round(x * scale)));
for (let i = 0; i < N; i++) {
  L[i] += padBusL[i] * 0.75 + rvL[i] * 0.6;
  R[i] += padBusR[i] * 0.75 + rvR[i] * 0.6;
}

// ---------- fade final, saturação suave e normalização (-3 dBFS) ----------
let peak = 0;
for (let i = 0; i < N; i++) {
  const t = i / SR;
  const g = (1 - smooth(t, DUR - 2.2, DUR)) * smooth(t, 0, 0.05);
  L[i] = Math.tanh(L[i] * g * 1.2);
  R[i] = Math.tanh(R[i] * g * 1.2);
  peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
}
const norm = Math.pow(10, -3 / 20) / (peak || 1);
const pcm = Buffer.alloc(44 + N * 4);
pcm.write("RIFF", 0);
pcm.writeUInt32LE(36 + N * 4, 4);
pcm.write("WAVEfmt ", 8);
pcm.writeUInt32LE(16, 16);
pcm.writeUInt16LE(1, 20);
pcm.writeUInt16LE(2, 22);
pcm.writeUInt32LE(SR, 24);
pcm.writeUInt32LE(SR * 4, 28);
pcm.writeUInt16LE(4, 32);
pcm.writeUInt16LE(16, 34);
pcm.write("data", 36);
pcm.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) {
  pcm.writeInt16LE(Math.round(clamp(L[i] * norm, -1, 1) * 32767), 44 + i * 4);
  pcm.writeInt16LE(Math.round(clamp(R[i] * norm, -1, 1) * 32767), 46 + i * 4);
}
ensureDir(path.dirname(out));
fs.writeFileSync(out, pcm);
ensureDir(path.dirname(stamp));
fs.writeFileSync(stamp, key);
console.log(`✔ Trilha gerada: ${DUR.toFixed(1)}s → ${path.relative(ROOT, out)}`);
