import React from "react";
import { AbsoluteFill } from "remotion";
import { HomeBackdrop, Particles } from "../../../components/Backgrounds";
import { CharacterShot } from "../../../components/CharacterShot";
import { AlertPulse, AlertTitle, FishingHook, NotifBubble } from "../../../components/Overlays";
import { EXPR, HAND } from "../../../components/Victim";
import { cueFrame, sceneFrames } from "../timeline";

const ID = "s01-gancho";

/**
 * Cena 01 — Gancho. Em casa, à noite, a pessoa recebe a promessa de
 * "contemplação garantida" e se empolga. No "Cuidado!" um anzol desce e fisga
 * a mensagem; no "golpe" ela vira alerta vermelho e é puxada. A pessoa leva o susto.
 */
export const S01Gancho: React.FC = () => {
  const { duration } = sceneFrames(ID);
  const contemplado = cueFrame(ID, "contemplado");
  const dias = cueFrame(ID, "dias");
  const cuidado = cueFrame(ID, "cuidado");
  const golpe = cueFrame(ID, "golpe");
  const BUBBLE = { x: 560, y: 660 };
  const HOOK_Y = BUBBLE.y - 138;
  return (
    <AbsoluteFill>
      <HomeBackdrop mood="night" />
      <Particles count={12} />
      <CharacterShot
        faceY={1080}
        width={880}
        duration={duration}
        zoomFrom={1}
        zoomTo={1.08}
        expr={[
          { at: 0, v: EXPR.curious },
          { at: contemplado, v: EXPR.happy },
          { at: dias, v: EXPR.excited },
          { at: golpe + 2, v: EXPR.shocked },
        ]}
        left={[
          { at: 0, v: HAND.lRest },
          { at: dias, v: HAND.lCheer },
          { at: golpe + 2, v: HAND.lCheek },
        ]}
        right={[
          { at: 0, v: HAND.rPhoneClose },
          { at: dias, v: HAND.rPhone },
        ]}
        screen={[
          { at: 0, v: "chat" },
          { at: golpe, v: "alert" },
        ]}
        tremble={[
          { at: 0, v: 0 },
          { at: golpe + 2, v: 1 },
        ]}
      />
      <FishingHook x={BUBBLE.x + 40} y={HOOK_Y} at={cuidado - 6} pullAt={golpe + 6} />
      <NotifBubble x={BUBBLE.x} y={BUBBLE.y} at={contemplado - 4} text="Contemplação garantida em poucos dias! 🎉" turnRedAt={golpe} pullAt={golpe + 6} hookY={HOOK_Y - BUBBLE.y} />
      <AlertTitle at={4} top={230} />
      <AlertPulse at={0} duration={12} />
      <AlertPulse at={cuidado} duration={18} />
      <AlertPulse at={golpe} duration={26} />
    </AbsoluteFill>
  );
};
