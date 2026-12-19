/** Efeitos sonoros ancorados nas palavras da narração (frames absolutos). SFX: biblioteca HyperFrames (Pixabay). */
import type { Sfx } from "../../components/SoundDesign";
import { absFrame, scene, sec, TIMELINE } from "./timeline";

export const buildSfx = (): Sfx[] => {
  const list: Sfx[] = [];
  const add = (file: string, at: number, volume: number, extra: Partial<Sfx> = {}) => list.push({ file, at: Math.max(0, at), volume, ...extra });
  const start = (id: string) => sec(scene(id).start);

  // transições
  TIMELINE.scenes.slice(1).forEach((s) => add("whoosh.mp3", sec(s.start) - 9, 0.38));

  // 01 — gancho
  add("impact-bass-2.mp3", 2, 0.45);
  add("sparkle.mp3", absFrame("s01-gancho", "animado"), 0.25);
  add("pop.mp3", absFrame("s01-gancho", "pedindo") - 4, 0.3);
  add("typing.mp3", absFrame("s01-gancho", "pedindo") + 4, 0.2, { duration: 50 });

  // 02 — dor
  for (const w of ["roteiro", "gravacao", "narracao", "legenda", "edicao"]) add("pop.mp3", absFrame("s02-dor", w), 0.3);
  add("click-soft.mp3", absFrame("s02-dor", "fazer"), 0.3);
  add("glitch-2.mp3", absFrame("s02-dor", "horas"), 0.25);
  add("impact-bass-1.mp3", absFrame("s02-dor", "dias"), 0.5);
  add("error.mp3", absFrame("s02-dor", "dias") + 2, 0.18);

  // 03 — solução
  add("riser.mp3", start("s03-solucao") - 30, 0.25);
  add("whoosh-cinematic.mp3", absFrame("s03-solucao", "reelforge") - 8, 0.35);
  add("impact-bass-2.mp3", absFrame("s03-solucao", "reelforge"), 0.5);
  add("pop.mp3", absFrame("s03-solucao", "skill"), 0.25);
  add("sparkle.mp3", absFrame("s03-solucao", "gratuita"), 0.35);
  add("typing.mp3", absFrame("s03-solucao", "voce"), 0.22, { duration: 40 });
  add("chime.mp3", absFrame("s03-solucao", "resto"), 0.32);

  // 04 — como funciona
  for (const w of ["escreve", "gera", "anima", "sincroniza", "efeitos"]) add("click.mp3", absFrame("s04-como-funciona", w), 0.32);
  add("ping.mp3", absFrame("s04-como-funciona", "original"), 0.3);

  // 05 — resultado
  add("whoosh-short.mp3", start("s05-resultado") + 2, 0.28);
  add("chime.mp3", absFrame("s05-resultado", "pronto"), 0.25);
  for (const w of ["alta", "reels", "tiktok", "shorts", "qualquer", "nicho"]) add("pop.mp3", absFrame("s05-resultado", w), 0.24);
  add("sparkle.mp3", absFrame("s05-resultado", "nicho") + 6, 0.25);

  // 06 — revelação + CTA
  add("impact-bass-1.mp3", absFrame("s06-cta", "feito"), 0.45);
  add("whoosh-short.mp3", absFrame("s06-cta", "quer") - 4, 0.3);
  add("notification.mp3", absFrame("s06-cta", "comente"), 0.35);
  add("key-press.mp3", absFrame("s06-cta", "reel"), 0.35, { duration: 20 });
  add("pop.mp3", absFrame("s06-cta", "reel") + 22, 0.3);
  add("ping.mp3", absFrame("s06-cta", "mando"), 0.3);
  add("sparkle.mp3", sec(scene("s06-cta").voiceEnd) + 4, 0.22);
  return list;
};
