import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { FilmFinish } from "../../components/Backgrounds";
import { CaptionTerm, Captions } from "../../components/Captions";
import { LightSweep } from "../../components/Overlays";
import { SoundDesign } from "../../components/SoundDesign";
import { COLORS } from "./palette";
import "../../config/fonts";
import { S01Gancho } from "./scenes/S01Gancho";
import { S02Dor } from "./scenes/S02Dor";
import { S03Solucao } from "./scenes/S03Solucao";
import { S04ComoFunciona } from "./scenes/S04ComoFunciona";
import { S05Resultado } from "./scenes/S05Resultado";
import { S06Cta } from "./scenes/S06Cta";
import { buildSfx } from "./sfx";
import { sceneFrames, TIMELINE, TL } from "./timeline";

export const SLUG = "reelforge-promo";

const TERMS: CaptionTerm[] = [
  { words: ["reels"], tone: "gold" },
  { words: ["reels,"], tone: "gold" },
  { words: ["inteligencia", "artificial?"], tone: "gold" },
  { words: ["horas."], tone: "alert" },
  { words: ["dias."], tone: "alert" },
  { words: ["reelforge:"], tone: "gold" },
  { words: ["gratuita"], tone: "gold" },
  { words: ["claude", "code."], tone: "gold" },
  { words: ["palavra", "por", "palavra"], tone: "gold" },
  { words: ["qualquer", "nicho."], tone: "gold" },
  { words: ["comente"], tone: "gold" },
  { words: ["reel,"], tone: "gold" },
];

const SCENES: { id: string; C: React.FC }[] = [
  { id: "s01-gancho", C: S01Gancho },
  { id: "s02-dor", C: S02Dor },
  { id: "s03-solucao", C: S03Solucao },
  { id: "s04-como-funciona", C: S04ComoFunciona },
  { id: "s05-resultado", C: S05Resultado },
  { id: "s06-cta", C: S06Cta },
];

const SFX = buildSfx();

export const ReelForgePromo: React.FC<{ showCaptions?: boolean }> = ({ showCaptions = true }) => (
  <AbsoluteFill style={{ background: COLORS.navy }}>
    {SCENES.map(({ id, C }) => {
      const { from, duration } = sceneFrames(id);
      return (
        <Sequence key={id} name={id} from={from} durationInFrames={duration} premountFor={30}>
          <C />
        </Sequence>
      );
    })}
    {TIMELINE.scenes.slice(1).map((s) => (
      <LightSweep key={s.id} at={sceneFrames(s.id).from} color={COLORS.goldLight} />
    ))}
    {showCaptions ? <Captions timeline={TIMELINE} terms={TERMS} top={1340} palette={{ gold: COLORS.gold, red: COLORS.red }} /> : null}
    <FilmFinish />
    <SoundDesign slug={SLUG} tl={TL} sfx={SFX} />
  </AbsoluteFill>
);
