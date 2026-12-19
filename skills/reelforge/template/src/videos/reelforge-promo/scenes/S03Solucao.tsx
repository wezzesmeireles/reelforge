import React from "react";
import { AbsoluteFill } from "remotion";
import { GraphicBackdrop, Particles } from "../../../components/Backgrounds";
import { EXPR, HAND } from "../../../components/Victim";
import { COLORS } from "../palette";
import { cueFrame, sceneFrames } from "../timeline";
import { AnaReaction, LogoReveal, Terminal } from "../ui";

const ID = "s03-solucao";

/** Cena 03 — A solução: o logo ReelForge se monta, ganha o selo "GRÁTIS"; no terminal, um pedido vira um reel pronto. */
export const S03Solucao: React.FC = () => {
  const { duration } = sceneFrames(ID);
  const reelforge = cueFrame(ID, "reelforge");
  const skill = cueFrame(ID, "skill");
  const gratuita = cueFrame(ID, "gratuita");
  const voce = cueFrame(ID, "voce");
  const resto = cueFrame(ID, "resto");
  return (
    <AbsoluteFill>
      <GraphicBackdrop accent={COLORS.violet} />
      <Particles count={22} />
      <AnaReaction
        duration={duration}
        expr={[
          { at: 0, v: EXPR.curious },
          { at: reelforge, v: EXPR.excited },
          { at: voce, v: EXPR.happy },
          { at: resto, v: EXPR.excited },
        ]}
        left={[
          { at: 0, v: HAND.lRest },
          { at: gratuita, v: HAND.lCheer },
          { at: voce, v: HAND.lChin },
          { at: resto, v: HAND.lUp },
        ]}
        right={[
          { at: 0, v: HAND.rPhone },
          { at: resto, v: HAND.rShow },
        ]}
        screen={[{ at: 0, v: "chat" }, { at: resto, v: "share" }]}
      />
      <LogoReveal at={Math.max(2, reelforge - 6)} pillAt={skill} freeAt={gratuita} top={250} />
      <Terminal at={voce - 4} prompt="cria um reels sobre café perfeito" doneAt={resto} top={760} />
    </AbsoluteFill>
  );
};
