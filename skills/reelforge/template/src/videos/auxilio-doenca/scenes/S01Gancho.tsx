import React from "react";
import { AbsoluteFill } from "remotion";
import { Particles, WorkplaceBackdrop } from "../../../components/Backgrounds";
import { CharacterShot } from "../../../components/CharacterShot";
import { AlertPulse, AlertTitle, FallingBox } from "../../../components/Overlays";
import { EXPR, HAND } from "../../../components/Victim";
import { cueFrame, sceneFrames } from "../timeline";

const ID = "s01-gancho";

/**
 * Cena 01 — Gancho. No trabalho, João passa mal (tontura); em seguida uma
 * caixa cai na mão dele (acidente). Ele não consegue trabalhar. "Calma!" →
 * título AUXÍLIO-DOENÇA.
 */
export const S01Gancho: React.FC = () => {
  const { duration } = sceneFrames(ID);
  const doente = cueFrame(ID, "doente");
  const acidente = cueFrame(ID, "acidente");
  const trabalhar = cueFrame(ID, "trabalhar");
  const calma = cueFrame(ID, "calma");
  return (
    <AbsoluteFill>
      <WorkplaceBackdrop mood="normal" />
      <Particles count={10} />
      <CharacterShot
        look="joao"
        hardHat
        phone={false}
        faceY={1090}
        width={860}
        duration={duration}
        zoomFrom={1}
        zoomTo={1.08}
        expr={[
          { at: 0, v: EXPR.neutral },
          { at: doente - 4, v: EXPR.sick },
          { at: acidente + 6, v: EXPR.shocked },
          { at: trabalhar, v: EXPR.sad },
          { at: calma, v: EXPR.curious },
          { at: calma + 18, v: EXPR.relieved },
        ]}
        sick={[
          { at: 0, v: 0 },
          { at: doente - 4, v: 1 },
          { at: acidente + 6, v: 0.3 },
          { at: calma, v: 0 },
        ]}
        left={[
          { at: 0, v: HAND.lRest },
          { at: doente, v: { x: 214, y: 196 } },
          { at: acidente - 4, v: { x: 120, y: 560 } },
          { at: acidente + 8, v: HAND.lCheer },
          { at: trabalhar, v: HAND.lChest },
        ]}
        right={[
          { at: 0, v: HAND.rRest },
          { at: acidente + 8, v: { x: 250, y: 470 } },
          { at: calma, v: HAND.rRest },
        ]}
        bandage={[
          { at: 0, v: 0 },
          { at: trabalhar, v: 1 },
        ]}
        tremble={[
          { at: 0, v: 0 },
          { at: doente, v: 0.5 },
          { at: acidente + 6, v: 1 },
          { at: trabalhar + 10, v: 0 },
        ]}
      />
      <FallingBox x={150} y={1330} at={acidente + 4} />
      <AlertTitle at={4} top={230} pill="VOCÊ TEM DIREITO?" tone="gold" line1="AUXÍLIO-" line2="DOENÇA" size2={140} />
      <AlertPulse at={acidente + 4} duration={22} />
    </AbsoluteFill>
  );
};
