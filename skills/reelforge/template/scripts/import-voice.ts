/**
 * Importa uma narração já gerada (ex.: baixada do site do ElevenLabs) e
 * sincroniza o vídeo com ela:
 *  1. ajusta o andamento (atempo, sem alterar o tom) e converte para WAV 48 kHz;
 *  2. transcreve localmente (VoiceStudio / faster-whisper) para obter os trechos reais;
 *  3. alinha palavra por palavra pela energia do áudio (pausas reais = pontuação,
 *     palavras distribuídas por sílabas dentro de cada frase);
 *  4. grava src/config/timeline.json, output/<slug>.srt e output/<slug>-narracao.wav.
 *
 *   uso: tsx scripts/import-voice.ts <slug> [--file=arquivo.mp3] [--tempo=1.05]
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { CACHE, ensureDir, ffmpeg, flag, getSlug, readJson, readWavMono16, sha, videoPaths, writeJson } from "./lib";

type ScriptCfg = { slug: string; scenes: { id: string; label: string; narration: string }[] };
type Seg = { start: number; end: number; text: string };
type W = { text: string; start: number; end: number };

const SLUG = getSlug();
const P = videoPaths(SLUG);
const input = path.resolve(flag("file") ?? P.voiceOriginal);
const TEMPO = Number(flag("tempo") ?? 1.05);
const LEAD_IN = 0.25;
const SR = 48000;
const VOICESTUDIO = process.env.VOICESTUDIO_CLI || "C:/Program Files/VoiceStudio/resources/cli/voicestudio.exe";

const script = readJson<ScriptCfg>(P.script);
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, "");
const syllables = (w: string) => Math.max(1, (norm(w).match(/[aeiouy]+/g) || []).length);

// 1. andamento + WAV 48 kHz mono com respiro inicial
ensureDir(P.assets);
const wav = P.voiceWav;
const tempoFilter = TEMPO !== 1 ? `atempo=${TEMPO},` : "";
ffmpeg(["-i", input, "-af", `${tempoFilter}aresample=${SR},adelay=${Math.round(LEAD_IN * 1000)}`, "-ac", "1", "-c:a", "pcm_s16le", wav]);
const { samples } = readWavMono16(wav);
const total = samples.length / SR;
console.log(`• Áudio: ${total.toFixed(2)} s (andamento ×${TEMPO})`);

// 2. transcrição (cache pelo conteúdo do arquivo processado)
const key = sha({ size: fs.statSync(wav).size, first: Array.from(samples.slice(48000, 48100)), TEMPO });
const trFile = path.join(CACHE, `transcricao-${key}.json`);
if (!fs.existsSync(trFile)) {
  console.log("• Transcrevendo localmente (VoiceStudio)…");
  execFileSync(VOICESTUDIO, ["--json", "transcribe", wav, "--language", "pt", "--format", "verbose_json", "-o", trFile, "--overwrite"], { stdio: "ignore" });
}
const segs = readJson<{ segments: Seg[] }>(trFile).segments.map((s) => ({ ...s, text: s.text.trim() }));

// 3. envelope de energia (10 ms)
const HOP = SR / 100;
const env: number[] = [];
for (let i = 0; i < samples.length; i += HOP) {
  let s = 0;
  for (let k = i; k < Math.min(samples.length, i + HOP); k++) s += (samples[k] / 32768) ** 2;
  env.push(Math.sqrt(s / HOP));
}
const sorted = [...env].sort((a, b) => a - b);
const thr = sorted[Math.floor(sorted.length * 0.95)] * 0.07;
const voiced = env.map((v) => v > thr);
const fr = (t: number) => Math.max(0, Math.min(env.length - 1, Math.round(t * 100)));

const firstVoiced = (a: number, b: number) => { for (let f = fr(a); f <= fr(b); f++) if (voiced[f]) return f / 100; return a; };
const lastVoiced = (a: number, b: number) => { for (let f = fr(b); f >= fr(a); f--) if (voiced[f]) return f / 100; return b; };

/** pausas (≥ 110 ms sem voz) dentro de [a, b] */
const pausesIn = (a: number, b: number) => {
  const out: { s: number; e: number }[] = [];
  let run = -1;
  for (let f = fr(a); f <= fr(b); f++) {
    if (!voiced[f] && run < 0) run = f;
    if (voiced[f] && run >= 0) {
      if (f - run >= 11) out.push({ s: run / 100, e: f / 100 });
      run = -1;
    }
  }
  return out;
};

// fronteiras entre trechos: usa a pausa real mais longa perto de cada corte
for (let i = 0; i < segs.length - 1; i++) {
  const T = (segs[i].end + segs[i + 1].start) / 2;
  const ps = pausesIn(T - 0.9, T + 0.9);
  if (!ps.length) continue;
  const best = ps.reduce((x, y) => (y.e - y.s > x.e - x.s ? y : x));
  segs[i].end = best.s + 0.05;
  segs[i + 1].start = best.e - 0.05;
}

// palavras do roteiro (grafia oficial), consumidas na ordem dos trechos transcritos
const scriptWords = script.scenes.flatMap((sc) => sc.narration.split(/\s+/).map((text) => ({ text, scene: sc.id })));
let cursor = 0;
const aligned: (W & { scene: string })[] = [];

for (const seg of segs) {
  // nº de palavras do roteiro neste trecho: a transcrição pode escrever números
  // ("16º", "15") onde o roteiro tem palavras ("décimo sexto"); por isso o fim do
  // trecho é ancorado na 1ª palavra do trecho seguinte, quando ela confere.
  let n = seg.text.split(/\s+/).filter((w) => norm(w)).length;
  const si = segs.indexOf(seg);
  if (si === segs.length - 1) n = scriptWords.length - cursor;
  else {
    const nextFirst = norm(segs[si + 1].text.split(/\s+/)[0]);
    const cands = [0, -1, 1, -2, 2, -3, 3].map((d) => n + d).filter((k) => k > 0 && norm(scriptWords[cursor + k]?.text ?? "") === nextFirst);
    if (cands.length) n = cands[0];
  }
  const words = scriptWords.slice(cursor, cursor + n);
  cursor += n;
  // os tempos já são do áudio processado (andamento e respiro aplicados)
  const t0 = seg.start;
  const a = firstVoiced(t0 - 0.25, t0 + 0.6);
  const b = lastVoiced(seg.end - 0.6, seg.end + 0.3);
  // limites de frase: após palavras com pontuação (exceto a última)
  const weights = words.map((w) => syllables(w.text) + 0.6);
  const totalW = weights.reduce((x, y) => x + y, 0);
  const breaks: { idx: number; expected: number }[] = [];
  let acc = 0;
  words.forEach((w, i) => {
    acc += weights[i];
    if (i < words.length - 1 && /[,.;:?!]$/.test(w.text)) breaks.push({ idx: i, expected: a + ((b - a) * acc) / totalW });
  });
  const pauses = pausesIn(a, b);
  const chosen: { idx: number; s: number; e: number }[] = [];
  let minT = a;
  for (const br of breaks) {
    const cands = pauses.filter((p) => p.s > minT && Math.abs((p.s + p.e) / 2 - br.expected) < 0.7);
    if (!cands.length) continue;
    const best = cands.reduce((x, y) => (Math.abs((x.s + x.e) / 2 - br.expected) < Math.abs((y.s + y.e) / 2 - br.expected) ? x : y));
    chosen.push({ idx: br.idx, s: best.s, e: best.e });
    minT = best.e;
  }
  // distribui palavras dentro de cada frase
  let startIdx = 0;
  let phraseStart = a;
  const bounds = [...chosen, { idx: words.length - 1, s: b, e: b }];
  for (const bd of bounds) {
    const ws = words.slice(startIdx, bd.idx + 1);
    const wts = ws.map((w) => syllables(w.text) + 0.6);
    const sum = wts.reduce((x, y) => x + y, 0);
    let t = phraseStart;
    ws.forEach((w, k) => {
      const d = ((bd.s - phraseStart) * wts[k]) / sum;
      aligned.push({ text: w.text, scene: w.scene, start: +t.toFixed(3), end: +(t + d * 0.94).toFixed(3) });
      t += d;
    });
    startIdx = bd.idx + 1;
    phraseStart = bd.e;
  }
}
// garante ordem estrita (sem sobreposição entre palavras vizinhas)
for (let i = 1; i < aligned.length; i++) {
  const p = aligned[i - 1];
  const w = aligned[i];
  if (w.start < p.end) {
    const mid = Math.max(p.start + 0.06, (p.start + w.end) / 2 - 0.01);
    p.end = +Math.min(p.end, mid).toFixed(3);
    w.start = +Math.max(w.start, p.end + 0.01).toFixed(3);
  }
}
if (cursor !== scriptWords.length) console.warn(`⚠ Transcrição com ${cursor} palavras; roteiro tem ${scriptWords.length}. Confira o áudio.`);

// 4. cenas e timeline
const scenes = script.scenes.map((sc, i) => {
  const ws = aligned.filter((w) => w.scene === sc.id).map(({ scene, ...w }) => w);
  return { id: sc.id, label: sc.label, text: sc.narration, words: ws, voiceEnd: ws[ws.length - 1].end, start: 0, end: 0 };
});
scenes.forEach((s, i) => {
  s.start = i === 0 ? 0 : +Math.max(scenes[i - 1].voiceEnd + 0.05, s.words[0].start - 0.18).toFixed(3);
});
scenes.forEach((s, i) => (s.end = i < scenes.length - 1 ? scenes[i + 1].start : +total.toFixed(3)));

writeJson(P.timeline, {
  generatedWith: { provider: "elevenlabs (site)", source: path.basename(input), tempo: TEMPO, alignment: "VoiceStudio faster-whisper (trechos) + energia do áudio (palavras)" },
  sampleRate: SR,
  durationSec: +total.toFixed(3),
  scenes,
});

// SRT
const srtTime = (t: number) => {
  const ms = Math.round(t * 1000);
  const p = (n: number, l = 2) => String(n).padStart(l, "0");
  return `${p(Math.floor(ms / 3600000))}:${p(Math.floor((ms % 3600000) / 60000))}:${p(Math.floor((ms % 60000) / 1000))},${p(ms % 1000, 3)}`;
};
const lines: string[] = [];
let n = 1;
for (const sc of scenes) {
  let chunk: W[] = [];
  const flush = () => {
    if (!chunk.length) return;
    lines.push(String(n++), `${srtTime(chunk[0].start)} --> ${srtTime(chunk[chunk.length - 1].end)}`, chunk.map((w) => w.text).join(" "), "");
    chunk = [];
  };
  for (const w of sc.words) {
    chunk.push(w);
    if (chunk.length >= 6 || /[.!?:,]$/.test(w.text)) flush();
  }
  flush();
}
ensureDir(path.dirname(P.outSrt));
fs.writeFileSync(P.outSrt, lines.join("\n"));
fs.copyFileSync(wav, P.outWav);
console.log(`✔ Timeline: ${scenes.length} cenas, ${aligned.length} palavras · ${scenes.map((s) => `${s.id.slice(0, 3)} ${s.start.toFixed(1)}s`).join(" · ")}`);
