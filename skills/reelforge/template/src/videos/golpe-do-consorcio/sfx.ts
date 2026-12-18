/**
 * Mapa de efeitos sonoros, ancorado nas palavras da narração (frames absolutos).
 * Os SFX vêm da biblioteca do HyperFrames (media-use), licença Pixabay.
 */
import type { Sfx } from "../../components/SoundDesign";
import { cueFrame, scene, sec, TIMELINE } from "./timeline";

const abs = (sceneId: string, word: string, nth = 0) => sec(scene(sceneId).start) + cueFrame(sceneId, word, nth);
const start = (id: string) => sec(scene(id).start);

const RISER_SEC = 10.03;

export const buildSfx = (): Sfx[] => {
  const list: Sfx[] = [];
  const add = (file: string, at: number, volume: number, extra: Partial<Sfx> = {}) => list.push({ file, at: Math.max(0, at), volume, ...extra });

  // Cena 01 — gancho
  add("impact-bass-2.mp3", 0, 0.55);
  add("glitch-1.mp3", 6, 0.22);
  add("impact-bass-1.mp3", abs("s01-gancho", "cuidado") - 2, 0.6);
  add("glitch-3.mp3", abs("s01-gancho", "golpe"), 0.28);

  // transições entre cenas
  TIMELINE.scenes.slice(1).forEach((s) => add("whoosh.mp3", sec(s.start) - 9, 0.42));

  // Cena 02 — a promessa (notificações)
  const s2 = "s02-promessa";
  add("notification.mp3", abs(s2, "promessa") - 6, 0.3);
  add("notification.mp3", abs(s2, "credito") - 2, 0.3);
  add("impact-bass-1.mp3", abs(s2, "aprovado"), 0.32);
  add("notification.mp3", abs(s2, "contemplacao") - 2, 0.3);
  add("impact-bass-1.mp3", abs(s2, "garantida"), 0.32);
  add("notification.mp3", abs(s2, "dinheiro") + 4, 0.28);
  add("pop.mp3", abs(s2, "dinheiro") + 26, 0.3);

  // Cena 03 — Pix, tensão, contrato
  const s3 = "s03-como-funciona";
  add("click.mp3", start(s3) + 4, 0.35);
  add("typing.mp3", start(s3) + 8, 0.18);
  add("ping.mp3", start(s3) + 40, 0.32);
  add("chime.mp3", start(s3) + 41, 0.18);
  const mas = abs(s3, "mas");
  const cota = abs(s3, "cota");
  add("glitch-2.mp3", mas - 2, 0.2);
  const riserLen = Math.min(RISER_SEC, (cota - mas) / 30 + 0.2);
  add("riser.mp3", mas, 0.3, { trimBefore: sec(RISER_SEC - riserLen), duration: sec(riserLen) });
  for (let i = 0; i < 12; i++) add("click-soft.mp3", mas + Math.round(((cota - mas) * Math.sqrt(i / 12))), 0.14);
  add("whoosh-short.mp3", cota - 8, 0.3);
  add("impact-bass-2.mp3", abs(s3, "sem") - 3, 0.4);

  // Cena 04 — explicação jurídica
  const s4 = "s04-juridico";
  add("whoosh-short.mp3", start(s4) + 2, 0.26);
  add("glitch-3.mp3", abs(s4, "promessas") - 2, 0.16);
  add("whoosh-short.mp3", abs(s4, "promessas") - 2, 0.24);
  add("impact-bass-1.mp3", abs(s4, "publicidade"), 0.32);

  // Cena 05 — checklist
  const s5 = "s05-o-que-fazer";
  for (const w of ["comprovantes", "contratos", "anuncios", "conversas"]) {
    add("click.mp3", abs(s5, w), 0.38);
    add("pop.mp3", abs(s5, w) + 2, 0.18);
  }
  add("chime.mp3", abs(s5, "fundamentais"), 0.28);

  // Cena 06 — encerramento
  const s6 = "s06-encerramento";
  add("whoosh-short.mp3", start(s6) + 6, 0.2);
  add("impact-bass-2.mp3", abs(s6, "conhecer") - 2, 0.3);
  add("sparkle.mp3", abs(s6, "conhecer") + 4, 0.22);
  add("pop.mp3", abs(s6, "compartilhe"), 0.26);
  add("sparkle.mp3", sec(scene(s6).voiceEnd) + 4, 0.22);
  return list;
};

