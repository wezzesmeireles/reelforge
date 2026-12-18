import React from "react";
import { AbsoluteFill } from "remotion";
import { GraphicBackdrop, Particles } from "../../../components/Backgrounds";
import { Requirements } from "../../../components/Infographics";
import { EXPR, HAND } from "../../../components/Victim";
import { JoaoReaction } from "../Joao";
import { cueFrame, sceneFrames } from "../timeline";

const ID = "s03-quem-tem-direito";

/** Cena 03 — Quem tem direito: qualidade de segurado, 12 contribuições e os casos sem carência. */
export const S03QuemTemDireito: React.FC = () => {
  const doze = cueFrame(ID, "doze");
  const mas = cueFrame(ID, "mas");
  const exigida = cueFrame(ID, "exigida");
  const { duration } = sceneFrames(ID);
  return (
    <AbsoluteFill>
      <GraphicBackdrop />
      <Particles count={16} />
      <JoaoReaction
        duration={duration}
        expr={[{ at: 0, v: EXPR.thinking }, { at: doze, v: EXPR.worried }, { at: mas, v: EXPR.curious }, { at: exigida, v: EXPR.relieved }]}
        left={[{ at: 0, v: HAND.lChin }, { at: mas, v: HAND.lRest }, { at: exigida, v: HAND.lChest }]}
        right={[{ at: 0, v: HAND.rRest }]}
      />
      <AbsoluteFill style={{ alignItems: "center", top: 240 }}>
        <Requirements at={2} contribAt={doze - 6} contribUntil={doze + 24} exceptionAt={mas} source="Lei nº 8.213/1991, arts. 25, I, e 26, II" />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
