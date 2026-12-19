import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../../animations/motion";
import { GraphicBackdrop, Particles } from "../../../components/Backgrounds";
import { EXPR, HAND } from "../../../components/Victim";
import { COLORS } from "../palette";
import { cueFrame, sceneFrames } from "../timeline";
import { AnaReaction, CommentCTA, PhoneMock } from "../ui";

const ID = "s06-cta";

/** Cena 06 — Revelação ("este vídeo foi feito com ele") + CTA de comentário do Instagram: COMENTE REEL. */
export const S06Cta: React.FC = () => {
  const frame = useCurrentFrame();
  const { duration } = sceneFrames(ID);
  const este = cueFrame(ID, "este");
  const feito = cueFrame(ID, "feito");
  const quer = cueFrame(ID, "quer");
  const comente = cueFrame(ID, "comente");
  const reel = cueFrame(ID, "reel");
  const mando = cueFrame(ID, "mando");
  const out = ease(frame, [quer - 4, quer + 8], [0, 1]);
  return (
    <AbsoluteFill>
      <GraphicBackdrop accent={COLORS.violet} />
      <Particles count={26} />
      <AnaReaction
        duration={duration}
        expr={[
          { at: 0, v: EXPR.happy },
          { at: feito, v: EXPR.excited },
          { at: quer, v: EXPR.curious },
          { at: comente, v: EXPR.excited },
        ]}
        left={[
          { at: 0, v: HAND.lRest },
          { at: este, v: HAND.lUp },
          { at: quer, v: HAND.lChin },
          { at: comente, v: HAND.lCheer },
        ]}
        right={[
          { at: 0, v: HAND.rPhone },
          { at: comente, v: HAND.rUp },
        ]}
        screen={[{ at: 0, v: "share" }]}
      />
      {out < 1 ? (
        <AbsoluteFill style={{ opacity: 1 - out, transform: `scale(${1 - out * 0.2}) translateY(${-out * 120}px)` }}>
          <PhoneMock at={este - 4} top={250} scale={0.92} caption="este vídeo aqui" stamp={{ at: feito, text: "FEITO COM REELFORGE" }} />
        </AbsoluteFill>
      ) : null}
      <CommentCTA at={comente - 6} typeAt={reel} linkAt={mando} top={300} />
    </AbsoluteFill>
  );
};
