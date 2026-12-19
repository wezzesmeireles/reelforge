import React from "react";
import { AbsoluteFill } from "remotion";
import { HomeBackdrop, Particles } from "../../../components/Backgrounds";
import { CharacterShot } from "../../../components/CharacterShot";
import { EXPR, HAND } from "../../../components/Victim";
import { cueFrame, sceneFrames } from "../timeline";
import { HookTitle, PromptBubble } from "../ui";

const ID = "s01-gancho";

/** Cena 01 — Gancho: Ana, à noite, imagina criar um Reels só pedindo; o pedido aparece digitado num balão. */
export const S01Gancho: React.FC = () => {
  const { duration } = sceneFrames(ID);
  const criar = cueFrame(ID, "criar");
  const animado = cueFrame(ID, "animado");
  const pedindo = cueFrame(ID, "pedindo");
  const artificial = cueFrame(ID, "artificial");
  return (
    <AbsoluteFill>
      <HomeBackdrop mood="night" />
      <Particles count={14} />
      <CharacterShot
        look="ana"
        faceY={1120}
        width={820}
        duration={duration}
        zoomFrom={1}
        zoomTo={1.07}
        expr={[
          { at: 0, v: EXPR.curious },
          { at: criar, v: EXPR.thinking },
          { at: animado, v: EXPR.excited },
          { at: pedindo, v: EXPR.happy },
          { at: artificial, v: EXPR.excited },
        ]}
        left={[
          { at: 0, v: HAND.lRest },
          { at: criar, v: HAND.lChin },
          { at: animado, v: HAND.lCheer },
          { at: artificial, v: HAND.lUp },
        ]}
        right={[
          { at: 0, v: HAND.rPhoneClose },
          { at: pedindo, v: HAND.rShow },
        ]}
        screen={[{ at: 0, v: "chat" }]}
      />
      <HookTitle at={4} pill="E SE…" line1="UM REELS" line2="SÓ PEDINDO?" top={230} />
      <PromptBubble at={pedindo - 4} x={420} y={610} width={580} text="cria um Reels sobre como fazer o café perfeito" />
    </AbsoluteFill>
  );
};
