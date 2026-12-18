import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { FilmFinish } from "../../components/Backgrounds";
import { CaptionTerm, Captions } from "../../components/Captions";
import { LightSweep } from "../../components/Overlays";
import { SoundDesign } from "../../components/SoundDesign";
import { COLORS } from "../../config/brand";
import "../../config/fonts";
import { S01Gancho } from "./scenes/S01Gancho";
import { S02OQueE } from "./scenes/S02OQueE";
import { S03QuemTemDireito } from "./scenes/S03QuemTemDireito";
import { S04QuemPaga } from "./scenes/S04QuemPaga";
import { S05ComoPedir } from "./scenes/S05ComoPedir";
import { S06Negado } from "./scenes/S06Negado";
import { buildSfx } from "./sfx";
import { sceneFrames, TIMELINE, TL } from "./timeline";

export const SLUG = "auxilio-doenca";

const TERMS: CaptionTerm[] = [
  { words: ["auxilio-doenca"], tone: "gold" },
  { words: ["auxilio", "por", "incapacidade", "temporaria."], tone: "gold" },
  { words: ["quinze", "dias"], tone: "gold" },
  { words: ["doze", "contribuicoes."], tone: "gold" },
  { words: ["carencia"], tone: "gold" },
  { words: ["acidente,"], tone: "alert" },
  { words: ["acidente"], tone: "alert" },
  { words: ["inss"], tone: "gold" },
  { words: ["inss."], tone: "gold" },
  { words: ["cid,"], tone: "gold" },
  { words: ["negado?"], tone: "alert" },
  { words: ["recorrer"], tone: "gold" },
  { words: ["seus", "direitos"], tone: "gold" },
];

const SCENES: { id: string; C: React.FC }[] = [
  { id: "s01-gancho", C: S01Gancho },
  { id: "s02-o-que-e", C: S02OQueE },
  { id: "s03-quem-tem-direito", C: S03QuemTemDireito },
  { id: "s04-quem-paga", C: S04QuemPaga },
  { id: "s05-como-pedir", C: S05ComoPedir },
  { id: "s06-negado", C: S06Negado },
];

const SFX = buildSfx();

export const AuxilioDoenca: React.FC<{ showCaptions?: boolean }> = ({ showCaptions = true }) => (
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
