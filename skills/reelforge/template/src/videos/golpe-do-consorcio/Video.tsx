import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { FilmFinish } from "../../components/Backgrounds";
import { CaptionTerm, Captions } from "../../components/Captions";
import { LightSweep } from "../../components/Overlays";
import { SoundDesign } from "../../components/SoundDesign";
import { COLORS } from "../../config/brand";
import "../../config/fonts";
import { S01Gancho } from "./scenes/S01Gancho";
import { S02Promessa } from "./scenes/S02Promessa";
import { S03ComoFunciona } from "./scenes/S03ComoFunciona";
import { S04Juridico } from "./scenes/S04Juridico";
import { S05OQueFazer } from "./scenes/S05OQueFazer";
import { S06Encerramento } from "./scenes/S06Encerramento";
import { buildSfx } from "./sfx";
import { sceneFrames, TIMELINE, TL } from "./timeline";

export const SLUG = "golpe-do-consorcio";

const TERMS: CaptionTerm[] = [
  { words: ["golpe"], tone: "alert" },
  { words: ["cuidado"], tone: "alert" },
  { words: ["publicidade", "enganosa"], tone: "alert" },
  { words: ["promessas", "enganosas"], tone: "alert" },
  { words: ["contemplacao", "garantida"], tone: "gold" },
  { words: ["credito", "aprovado"], tone: "gold" },
  { words: ["sem", "garantia"], tone: "alert" },
  { words: ["seus", "direitos"], tone: "gold" },
  { words: ["comprovantes"], tone: "gold" },
  { words: ["sorteio"], tone: "gold" },
  { words: ["lance"], tone: "gold" },
];

const SCENES: { id: string; C: React.FC }[] = [
  { id: "s01-gancho", C: S01Gancho },
  { id: "s02-promessa", C: S02Promessa },
  { id: "s03-como-funciona", C: S03ComoFunciona },
  { id: "s04-juridico", C: S04Juridico },
  { id: "s05-o-que-fazer", C: S05OQueFazer },
  { id: "s06-encerramento", C: S06Encerramento },
];

const SFX = buildSfx();

export const GolpeDoConsorcio: React.FC<{ showCaptions?: boolean }> = ({ showCaptions = true }) => (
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
      <LightSweep key={s.id} at={sceneFrames(s.id).from} />
    ))}
    {showCaptions ? <Captions timeline={TIMELINE} terms={TERMS} top={1340} /> : null}
    <FilmFinish />
    <SoundDesign slug={SLUG} tl={TL} sfx={SFX} />
  </AbsoluteFill>
);
