import React from "react";
import { AbsoluteFill } from "remotion";
import { GraphicBackdrop, Particles } from "../../../components/Backgrounds";
import { PayTimeline } from "../../../components/Infographics";
import { EXPR, HAND } from "../../../components/Victim";
import { JoaoReaction } from "../Joao";
import { cueFrame, sceneFrames } from "../timeline";

const ID = "s04-quem-paga";

/** Cena 04 — Quem paga: empresa nos 15 primeiros dias; INSS a partir do 16º (empregado com carteira). */
export const S04QuemPaga: React.FC = () => {
  const { duration } = sceneFrames(ID);
  const empresa = cueFrame(ID, "empresa");
  const partir = cueFrame(ID, "partir");
  return (
  <AbsoluteFill>
    <GraphicBackdrop />
    <Particles count={16} />
    <AbsoluteFill style={{ alignItems: "center", top: 330 }}>
      <PayTimeline at={2} companyAt={empresa} inssAt={partir} source="Lei nº 8.213/1991, art. 60" />
    </AbsoluteFill>
    <JoaoReaction
      duration={duration}
      expr={[{ at: 0, v: EXPR.curious }, { at: empresa, v: EXPR.happy }, { at: partir, v: EXPR.thinking }, { at: partir + 30, v: EXPR.relieved }]}
      left={[{ at: 0, v: HAND.lRest }, { at: empresa, v: HAND.lCheer }, { at: partir, v: HAND.lChin }, { at: partir + 30, v: HAND.lChest }]}
      right={[{ at: 0, v: HAND.rRest }]}
    />
  </AbsoluteFill>
  );
};
