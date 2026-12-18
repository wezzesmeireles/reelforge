import { VIDEO } from "../config/brand";

export type Word = { text: string; start: number; end: number };
export type SceneTiming = { id: string; label: string; text: string; start: number; voiceEnd: number; end: number; words: Word[] };
export type TimelineData = { provisional?: boolean; durationSec: number; scenes: SceneTiming[] };

export const TAIL_SEC = 1.2; // respiro final para o encerramento
export const sec = (s: number) => Math.round(s * VIDEO.fps);

const norm = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, "");

/** Cria os utilitários de tempo de um vídeo a partir do seu timeline.json. */
export const createTimeline = (raw: unknown) => {
  const TIMELINE = raw as TimelineData;
  const TOTAL_FRAMES = sec(TIMELINE.durationSec + TAIL_SEC);

  const scene = (id: string): SceneTiming => {
    const s = TIMELINE.scenes.find((x) => x.id === id);
    if (!s) throw new Error(`Cena ${id} não encontrada em timeline.json`);
    return s;
  };

  /** n-ésima palavra da cena que começa com `needle` (sem acento/pontuação). */
  const wordAt = (sceneId: string, needle: string, nth = 0): Word => {
    const n = norm(needle);
    const hits = scene(sceneId).words.filter((w) => norm(w.text).startsWith(n));
    const w = hits[nth] ?? hits[0];
    if (!w) throw new Error(`Palavra "${needle}" não encontrada na cena ${sceneId}`);
    return w;
  };

  /** Frame relativo ao início da cena em que a palavra começa. */
  const cueFrame = (sceneId: string, needle: string, nth = 0) => sec(wordAt(sceneId, needle, nth).start - scene(sceneId).start);

  /** Frame absoluto em que a palavra começa. */
  const absFrame = (sceneId: string, needle: string, nth = 0) => sec(wordAt(sceneId, needle, nth).start);

  /** Início e duração de cada cena em frames (até o início da próxima). */
  const sceneFrames = (id: string) => {
    const i = TIMELINE.scenes.findIndex((s) => s.id === id);
    const s = TIMELINE.scenes[i];
    const next = TIMELINE.scenes[i + 1];
    const end = next ? next.start : TIMELINE.durationSec + TAIL_SEC;
    return { from: sec(s.start), duration: sec(end) - sec(s.start) };
  };

  /** Janelas de fala (s) — usadas para o ducking da trilha. */
  const speechWindows = TIMELINE.scenes.flatMap((s) => s.words.map((w) => [w.start, w.end] as const));

  return { TIMELINE, TOTAL_FRAMES, scene, wordAt, cueFrame, absFrame, sceneFrames, speechWindows };
};

export type Timeline = ReturnType<typeof createTimeline>;
