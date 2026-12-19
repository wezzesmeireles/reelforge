/** Efeitos sonoros ancorados nas palavras (frames absolutos). gen-*.wav: sintetizados pelo projeto (scripts/generate-sfx.ts); demais: biblioteca HyperFrames (Pixabay). */
import type { Sfx } from "../../components/SoundDesign";
import { absFrame, scene, sec, TIMELINE } from "./timeline";

export const buildSfx = (): Sfx[] => {
  const list: Sfx[] = [];
  const add = (file: string, at: number, volume: number, extra: Partial<Sfx> = {}) => list.push({ file, at: Math.max(0, at), volume, ...extra });
  const start = (id: string) => sec(scene(id).start);
  const A = absFrame;

  TIMELINE.scenes.slice(1).forEach((s) => add("gen-whoosh-3d.wav", sec(s.start) - 18, 0.35));

  // 01 — gancho
  add("gen-sub-drop.wav", 0, 0.35);
  add("sparkle.mp3", A("s01-gancho", "credito"), 0.3);
  add("gen-coin.wav", A("s01-gancho", "dias") - 2, 0.35);
  add("gen-coin.wav", A("s01-gancho", "dias") + 8, 0.25);
  add("gen-cash.wav", A("s01-gancho", "entrada"), 0.3);
  add("gen-braam.wav", A("s01-gancho", "cuidado") - 2, 0.45);
  add("gen-impact-3d.wav", A("s01-gancho", "golpe"), 0.55);
  add("gen-glitch.wav", A("s01-gancho", "golpe") + 2, 0.12);

  // 02 — como funciona
  add("gen-buzz.wav", A("s02-como-funciona", "jura") - 4, 0.12);
  add("notification.mp3", A("s02-como-funciona", "jura"), 0.3);
  add("gen-coin.wav", A("s02-como-funciona", "paga"), 0.35);
  add("gen-cash.wav", A("s02-como-funciona", "paga") + 6, 0.25);
  add("gen-paper.wav", A("s02-como-funciona", "assina") - 6, 0.4);
  add("gen-clock.wav", A("s02-como-funciona", "espera"), 0.4, { duration: 40 });
  add("gen-fail.wav", A("s02-como-funciona", "nunca"), 0.35);
  add("gen-sub-drop.wav", A("s02-como-funciona", "nunca") + 2, 0.4);

  // 03 — por que
  add("gen-heartbeat.wav", start("s03-por-que"), 0.35);
  add("gen-swoosh-up.wav", A("s03-por-que", "sorteio") - 8, 0.3);
  add("gen-tick.wav", A("s03-por-que", "sorteio") + 10, 0.4);
  add("gen-tick.wav", A("s03-por-que", "sorteio") + 16, 0.35);
  add("gen-stamp.wav", A("s03-por-que", "lance") + 8, 0.55);
  add("gen-swoosh-down.wav", A("s03-por-que", "ninguem") - 6, 0.3);

  // 04 — lei
  add("gen-swoosh-up.wav", start("s04-lei") + 2, 0.25);
  add("gen-fail.wav", A("s04-lei", "enganosa"), 0.3);
  add("gen-impact-3d.wav", A("s04-lei", "proibida") + 2, 0.45);
  add("gen-lock.wav", A("s04-lei", "codigo"), 0.45);

  // 05 — proteção
  add("gen-riser.wav", A("s05-protecao", "confira") - 30, 0.25);
  add("gen-stamp.wav", A("s05-protecao", "banco"), 0.35);
  add("gen-success.wav", A("s05-protecao", "autorizada"), 0.35);
  for (const w of ["contrato", "comprovantes", "conversas"]) add("gen-paper.wav", A("s05-protecao", w) - 2, 0.4);

  // 06 — pergunta final
  add("chime.mp3", A("s06-cta", "direitos"), 0.3);
  add("pop.mp3", A("s06-cta", "agora"), 0.3);
  add("notification.mp3", A("s06-cta", "comenta"), 0.35);
  add("sparkle.mp3", sec(scene("s06-cta").voiceEnd) + 2, 0.22);
  return list;
};
