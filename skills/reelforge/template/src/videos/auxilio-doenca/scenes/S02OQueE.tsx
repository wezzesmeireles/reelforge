import React from "react";
import { AbsoluteFill } from "remotion";
import { ease } from "../../../animations/motion";
import { GraphicBackdrop, Particles } from "../../../components/Backgrounds";
import { DayCounter, NameSwap } from "../../../components/Infographics";
import { useCurrentFrame } from "remotion";
import { EXPR, HAND } from "../../../components/Victim";
import { JoaoReaction } from "../Joao";
import { cueFrame, sceneFrames } from "../timeline";

const ID = "s02-o-que-e";

/** Cena 02 — O que é: troca de nome (auxílio-doença → auxílio por incapacidade temporária) e a regra dos 15 dias. */
export const S02OQueE: React.FC = () => {
  const frame = useCurrentFrame();
  const oficial = cueFrame(ID, "oficial");
  const pago = cueFrame(ID, "pago");
  const quinze = cueFrame(ID, "quinze");
  const { duration } = sceneFrames(ID);
  const out = ease(frame, [pago - 6, pago + 6], [0, 1]);
  return (
    <AbsoluteFill>
      <GraphicBackdrop />
      <Particles count={16} />
      <JoaoReaction
        duration={duration}
        expr={[{ at: 0, v: EXPR.curious }, { at: oficial, v: EXPR.thinking }, { at: pago, v: EXPR.curious }, { at: quinze + 10, v: EXPR.happy }]}
        left={[{ at: 0, v: HAND.lRest }, { at: oficial, v: HAND.lChin }, { at: quinze + 10, v: HAND.lCheer }]}
        right={[{ at: 0, v: HAND.rRest }]}
      />
      <AbsoluteFill style={{ alignItems: "center", top: 300, opacity: 1 - out, transform: `translateX(${-out * 700}px) rotate(${-out * 5}deg)` }}>
        <NameSwap at={2} swapAt={oficial} oldName="Auxílio-doença" newName="Auxílio por incapacidade temporária" />
      </AbsoluteFill>
      {frame >= pago - 8 ? (
        <AbsoluteFill style={{ alignItems: "center", top: 330 }}>
          <DayCounter at={pago - 4} until={quinze + 10} source="Lei nº 8.213/1991, art. 59" />
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};
