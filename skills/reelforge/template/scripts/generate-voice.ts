/**
 * Etapa 3–4 do pipeline: gera a narração no ElevenLabs (endpoint oficial
 * /v1/text-to-speech/{voice_id}/with-timestamps) e extrai os timestamps reais
 * de cada palavra a partir do alinhamento por caractere devolvido pela API.
 *
 * Cache: cache/elevenlabs/<hash>.json — o hash cobre texto, voz, modelo e
 * configurações. Repetir o comando não gasta créditos se nada mudou.
 *
 * Saídas:
 *   public/assets/audio/narracao.wav        (48 kHz, mono, 16-bit)
 *   public/assets/audio/<cena>.wav
 *   src/config/timeline.json                (cenas + palavras com tempo)
 *   output/golpe-do-consorcio.srt
 */
import fs from "node:fs";
import path from "node:path";
import {
  CACHE, ffmpeg, getSlug, readJson, readWavMono16, requireEnv, sha, videoPaths, writeJson, writeWavMono16, ensureDir,
} from "./lib";

type Scene = { id: string; label: string; narration: string };
type ScriptCfg = { slug: string; gapAfterSceneSec: number; scenes: Scene[] };
type Alignment = { characters: string[]; character_start_times_seconds: number[]; character_end_times_seconds: number[] };

const SR = 48000;
const P = videoPaths(getSlug());
const script = readJson<ScriptCfg>(P.script);
const apiKey = requireEnv("ELEVENLABS_API_KEY");
const voiceId = requireEnv("ELEVENLABS_VOICE_ID");
const modelId = process.env.ELEVENLABS_MODEL_ID?.trim() || "eleven_multilingual_v2";

const voiceSettings = { stability: 0.42, similarity_boost: 0.8, style: 0.35, use_speaker_boost: true, speed: 1.04 };

const fetchScene = async (scene: Scene, prev?: Scene, next?: Scene) => {
  const body = {
    text: scene.narration,
    model_id: modelId,
    language_code: modelId.includes("multilingual_v2") ? undefined : "pt",
    voice_settings: voiceSettings,
    previous_text: prev?.narration,
    next_text: next?.narration,
    seed: 1234,
  };
  const key = sha({ voiceId, body, v: 2 });
  const cacheFile = path.join(CACHE, "elevenlabs", `${scene.id}-${key}.json`);
  if (fs.existsSync(cacheFile)) {
    console.log(`• ${scene.id}: cache`);
    return readJson<{ audio_base64: string; alignment: Alignment; format: string }>(cacheFile);
  }
  for (const format of ["pcm_48000", "mp3_44100_192", "mp3_44100_128"]) {
    const url = `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}/with-timestamps?output_format=${format}`;
    const res = await fetch(url, {
      method: "POST",
      headers: { "xi-api-key": apiKey, "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      const txt = await res.text();
      // formatos de maior qualidade exigem planos específicos: tenta o próximo
      if ((res.status === 403 || res.status === 400 || res.status === 422) && /output_format|format|tier|subscription/i.test(txt)) {
        console.warn(`  ${format} indisponível no plano, tentando outro formato…`);
        continue;
      }
      throw new Error(`ElevenLabs ${res.status}: ${txt}`);
    }
    const json = (await res.json()) as { audio_base64: string; alignment: Alignment };
    const out = { ...json, format };
    ensureDir(path.dirname(cacheFile));
    fs.writeFileSync(cacheFile, JSON.stringify(out));
    console.log(`• ${scene.id}: gerado (${format})`);
    return out;
  }
  throw new Error("Nenhum formato de saída aceito pela conta ElevenLabs.");
};

const toWav48k = (audioB64: string, format: string, dest: string) => {
  const raw = Buffer.from(audioB64, "base64");
  const tmp = path.join(CACHE, "tmp", `${path.basename(dest)}.${format.startsWith("pcm") ? "pcm" : "mp3"}`);
  ensureDir(path.dirname(tmp));
  fs.writeFileSync(tmp, raw);
  const input = format.startsWith("pcm") ? ["-f", "s16le", "-ar", format.split("_")[1], "-ac", "1", "-i", tmp] : ["-i", tmp];
  ffmpeg([...input, "-ar", String(SR), "-ac", "1", "-c:a", "pcm_s16le", dest]);
};

/** Agrupa caracteres em palavras com início/fim reais. */
const wordsFromAlignment = (a: Alignment, offset: number) => {
  const words: { text: string; start: number; end: number }[] = [];
  let cur = "";
  let start = 0;
  let end = 0;
  a.characters.forEach((ch, i) => {
    if (/\s/.test(ch)) {
      if (cur) words.push({ text: cur, start: start + offset, end: end + offset });
      cur = "";
      return;
    }
    if (!cur) start = a.character_start_times_seconds[i];
    cur += ch;
    end = a.character_end_times_seconds[i];
  });
  if (cur) words.push({ text: cur, start: start + offset, end: end + offset });
  return words.map((w) => ({ ...w, start: +w.start.toFixed(3), end: +w.end.toFixed(3) }));
};

const srtTime = (t: number) => {
  const ms = Math.round(t * 1000);
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")},${String(ms % 1000).padStart(3, "0")}`;
};

const main = async () => {
  const LEAD_IN = 0.25; // respiro antes da primeira palavra
  const audioDir = P.assets;
  const parts: Int16Array[] = [new Int16Array(Math.round(LEAD_IN * SR))];
  let cursor = LEAD_IN;
  const scenes = [];

  for (let i = 0; i < script.scenes.length; i++) {
    const s = script.scenes[i];
    const r = await fetchScene(s, script.scenes[i - 1], script.scenes[i + 1]);
    const wav = path.join(audioDir, `${s.id}.wav`);
    toWav48k(r.audio_base64, r.format, wav);
    const { samples } = readWavMono16(wav);
    const dur = samples.length / SR;
    const words = wordsFromAlignment(r.alignment, cursor);
    const gap = i === script.scenes.length - 1 ? 0.9 : script.gapAfterSceneSec;
    scenes.push({ id: s.id, label: s.label, text: s.narration, start: +cursor.toFixed(3), voiceEnd: +(cursor + dur).toFixed(3), end: +(cursor + dur + gap).toFixed(3), words });
    parts.push(samples, new Int16Array(Math.round(gap * SR)));
    cursor += dur + gap;
  }

  const total = parts.reduce((n, p) => n + p.length, 0);
  const all = new Int16Array(total);
  let o = 0;
  for (const p of parts) { all.set(p, o); o += p.length; }
  writeWavMono16(P.voiceWav, all, SR);

  const timeline = { generatedWith: { provider: "elevenlabs", modelId, voiceId, voiceSettings }, sampleRate: SR, durationSec: +(total / SR).toFixed(3), scenes };
  writeJson(P.timeline, timeline);

  // SRT: blocos curtos (até ~6 palavras ou pontuação forte)
  const lines: string[] = [];
  let n = 1;
  for (const sc of scenes) {
    let chunk: typeof sc.words = [];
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
  fs.copyFileSync(P.voiceWav, P.outWav);
  console.log(`\n✔ Narração: ${timeline.durationSec}s · ${scenes.length} cenas · timeline.json e SRT gravados.`);
};

main().catch((e) => { console.error(e); process.exit(1); });
