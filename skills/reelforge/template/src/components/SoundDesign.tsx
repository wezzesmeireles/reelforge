import { Audio } from "@remotion/media";
import React from "react";
import { interpolate, Sequence, staticFile } from "remotion";
import { Timeline } from "../lib/timeline";

export type Sfx = { file: string; at: number; volume: number; trimBefore?: number; duration?: number };

const FPS = 30;

/** Ganho da trilha com ducking (abaixa sob a voz) e fades de entrada/saída. */
const musicGain = (tl: Timeline, f: number) => {
  const t = f / FPS;
  let duck = 0;
  for (const [a, b] of tl.speechWindows) {
    if (t >= a - 0.12 && t <= b + 0.4) {
      const atk = interpolate(t, [a - 0.12, a], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      const rel = interpolate(t, [b, b + 0.4], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      duck = Math.max(duck, Math.min(atk, rel));
    }
  }
  const base = interpolate(duck, [0, 1], [0.55, 0.2]);
  const fadeIn = interpolate(f, [0, 12], [0.4, 1], { extrapolateRight: "clamp" });
  const fadeOut = interpolate(f, [tl.TOTAL_FRAMES - 45, tl.TOTAL_FRAMES - 2], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return base * fadeIn * fadeOut;
};

/**
 * Narração + trilha (com ducking) + efeitos sonoros.
 * Arquivos do vídeo em public/assets/<slug>/ (narracao.wav, trilha.wav); SFX compartilhados em public/assets/sfx/.
 */
export const SoundDesign: React.FC<{ slug: string; tl: Timeline; sfx: Sfx[] }> = ({ slug, tl, sfx }) => (
  <>
    {!tl.TIMELINE.provisional ? <Audio src={staticFile(`assets/${slug}/narracao.wav`)} volume={1} /> : null}
    <Audio src={staticFile(`assets/${slug}/trilha.wav`)} volume={(f) => musicGain(tl, f)} />
    {sfx.map((s, i) => (
      <Sequence key={i} from={Math.max(0, s.at)} durationInFrames={s.duration ?? 150} layout="none" name={`sfx ${s.file}`}>
        <Audio src={staticFile(`assets/sfx/${s.file}`)} volume={s.volume} trimBefore={s.trimBefore} />
      </Sequence>
    ))}
  </>
);
