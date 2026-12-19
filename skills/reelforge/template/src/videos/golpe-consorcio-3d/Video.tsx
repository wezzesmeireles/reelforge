import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { FilmFinish } from "../../components/Backgrounds";
import { CaptionTerm, Captions } from "../../components/Captions";
import { LightSweep } from "../../components/Overlays";
import { SoundDesign } from "../../components/SoundDesign";
import { COLORS } from "../../config/brand";
import "../../config/fonts";
import { S01Gancho } from "./scenes/S01Gancho";
import { S02ComoFunciona } from "./scenes/S02ComoFunciona";
import { S03PorQue } from "./scenes/S03PorQue";
import { S04Lei } from "./scenes/S04Lei";
import { S05Protecao } from "./scenes/S05Protecao";
import { S06Cta } from "./scenes/S06Cta";
import { buildSfx } from "./sfx";
import { sceneFrames, TIMELINE, TL } from "./timeline";

export const SLUG = "golpe-consorcio-3d";

const TERMS: CaptionTerm[] = [
  { words: ["credito", "garantido"], tone: "gold" },
  { words: ["cuidado."], tone: "alert" },
  { words: ["golpe."], tone: "alert" },
  { words: ["contemplado."], tone: "gold" },
  { words: ["nunca", "chega."], tone: "alert" },
  { words: ["mentira?"], tone: "alert" },
  { words: ["sorteio"], tone: "gold" },
  { words: ["lance."], tone: "gold" },
  { words: ["publicidade", "enganosa,"], tone: "alert" },
  { words: ["codigo", "de", "defesa", "do", "consumidor."], tone: "gold" },
  { words: ["banco", "central."], tone: "gold" },
  { words: ["guarde", "tudo:"], tone: "gold" },
  { words: ["seus", "direitos."], tone: "gold" },
  { words: ["comenta", "ai."], tone: "gold" },
];

const SCENES: { id: string; C: React.FC }[] = [
  { id: "s01-gancho", C: S01Gancho },
  { id: "s02-como-funciona", C: S02ComoFunciona },
  { id: "s03-por-que", C: S03PorQue },
  { id: "s04-lei", C: S04Lei },
  { id: "s05-protecao", C: S05Protecao },
  { id: "s06-cta", C: S06Cta },
];

const SFX = buildSfx();

export const GolpeConsorcio3D: React.FC<{ showCaptions?: boolean }> = ({ showCaptions = true }) => (
  <AbsoluteFill style={{ background: COLORS.navy }}>
    {SCENES.map(({ id, C }) => {
      const { from, duration } = sceneFrames(id);
      return (
        <Sequence key={id} name={id} from={from} durationInFrames={duration} premountFor={15}>
          <C />
        </Sequence>
      );
    })}
    {TIMELINE.scenes.slice(1).map((s) => (
      <LightSweep key={s.id} at={sceneFrames(s.id).from} />
    ))}
    {showCaptions ? <Captions timeline={TIMELINE} terms={TERMS} top={1340} /> : null}
    <FilmFinish />
    <SoundDesign slug={SLUG} tl={TL} sfx={SFX} />
  </AbsoluteFill>
);
