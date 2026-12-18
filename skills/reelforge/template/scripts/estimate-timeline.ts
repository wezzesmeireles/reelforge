/**
 * Timeline PROVISÓRIA (sem áudio): estima o tempo de cada palavra pelo número
 * de caracteres. Serve só para montar e pré-visualizar as cenas antes da
 * narração real. `npm run voice` substitui este arquivo pelos timestamps reais
 * devolvidos pelo ElevenLabs.
 */
import { getSlug, readJson, videoPaths, writeJson } from "./lib";

type ScriptCfg = { gapAfterSceneSec: number; scenes: { id: string; label: string; narration: string }[] };
const P = videoPaths(getSlug());
const script = readJson<ScriptCfg>(P.script);

const CPS = 17; // caracteres por segundo (fala dinâmica em PT-BR)
let t = 0.25;
const scenes = script.scenes.map((s, i) => {
  const start = t;
  const words = s.narration.split(/\s+/).map((text) => {
    const d = Math.max(0.14, (text.length + 1) / CPS);
    const pause = /[.!?]$/.test(text) ? 0.32 : /[,:]$/.test(text) ? 0.16 : 0;
    const w = { text, start: +t.toFixed(3), end: +(t + d).toFixed(3) };
    t += d + pause;
    return w;
  });
  const voiceEnd = t;
  t += i === script.scenes.length - 1 ? 0.9 : script.gapAfterSceneSec;
  return { id: s.id, label: s.label, text: s.narration, start: +start.toFixed(3), voiceEnd: +voiceEnd.toFixed(3), end: +t.toFixed(3), words };
});

writeJson(P.timeline, {
  provisional: true,
  sampleRate: 48000,
  durationSec: +t.toFixed(3),
  scenes,
});
console.log(`Timeline provisória: ${t.toFixed(1)}s`);
