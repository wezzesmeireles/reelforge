/** Efeitos sonoros ancorados nas palavras da narração (frames absolutos). SFX: biblioteca HyperFrames (Pixabay). */
import type { Sfx } from "../../components/SoundDesign";
import { absFrame, scene, sec, TIMELINE } from "./timeline";

export const buildSfx = (): Sfx[] => {
  const list: Sfx[] = [];
  const add = (file: string, at: number, volume: number, extra: Partial<Sfx> = {}) => list.push({ file, at: Math.max(0, at), volume, ...extra });
  const start = (id: string) => sec(scene(id).start);

  // 01 — gancho
  add("impact-bass-2.mp3", 0, 0.45);
  add("glitch-3.mp3", absFrame("s01-gancho", "doente") - 4, 0.2);
  add("whoosh-short.mp3", absFrame("s01-gancho", "acidente") - 8, 0.35);
  add("impact-bass-1.mp3", absFrame("s01-gancho", "acidente") + 4, 0.6);
  add("error.mp3", absFrame("s01-gancho", "acidente") + 6, 0.18);
  add("sparkle.mp3", absFrame("s01-gancho", "calma"), 0.3);

  // transições
  TIMELINE.scenes.slice(1).forEach((s) => add("whoosh.mp3", sec(s.start) - 9, 0.4));

  // 02 — o que é
  add("typing.mp3", absFrame("s02-o-que-e", "oficial") + 2, 0.22);
  add("click-soft.mp3", absFrame("s02-o-que-e", "oficial") - 6, 0.3);
  const pago = absFrame("s02-o-que-e", "pago");
  const quinze = absFrame("s02-o-que-e", "quinze") + 10;
  for (let i = 0; i < 16; i++) add("click-soft.mp3", pago + 2 + Math.round(((quinze - pago - 2) * i) / 16), 0.12);
  add("ping.mp3", quinze, 0.35);

  // 03 — quem tem direito
  add("pop.mp3", start("s03-quem-tem-direito") + 4, 0.25);
  add("pop.mp3", start("s03-quem-tem-direito") + 10, 0.25);
  const doze = absFrame("s03-quem-tem-direito", "doze");
  for (let i = 0; i < 12; i++) add("click-soft.mp3", doze - 6 + Math.round((30 * i) / 12), 0.12);
  add("chime.mp3", absFrame("s03-quem-tem-direito", "mas"), 0.28);

  // 04 — quem paga
  add("ping.mp3", absFrame("s04-quem-paga", "empresa") + 20, 0.3);
  add("pop.mp3", absFrame("s04-quem-paga", "empresa") + 12, 0.2);
  add("chime.mp3", absFrame("s04-quem-paga", "partir") + 20, 0.3);
  add("pop.mp3", absFrame("s04-quem-paga", "partir") + 12, 0.2);

  // 05 — como pedir
  add("whoosh-short.mp3", start("s05-como-pedir") + 2, 0.25);
  add("click.mp3", start("s05-como-pedir") + 12, 0.25);
  add("whoosh-short.mp3", absFrame("s05-como-pedir", "tenha") - 6, 0.25);
  for (const w of ["cid", "data", "tempo"]) add("click.mp3", absFrame("s05-como-pedir", w), 0.38);

  // 06 — negado / encerramento
  add("error.mp3", absFrame("s06-negado", "negado"), 0.3);
  add("impact-bass-1.mp3", absFrame("s06-negado", "negado"), 0.35);
  add("whoosh-short.mp3", absFrame("s06-negado", "recorrer"), 0.3);
  add("pop.mp3", absFrame("s06-negado", "justica"), 0.25);
  add("pop.mp3", absFrame("s06-negado", "compartilhe"), 0.28);
  add("sparkle.mp3", sec(scene("s06-negado").voiceEnd) + 4, 0.22);
  return list;
};
