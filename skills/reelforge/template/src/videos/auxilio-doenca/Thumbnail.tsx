import React from "react";
import { AbsoluteFill } from "remotion";
import { FilmFinish, Particles, WorkplaceBackdrop } from "../../components/Backgrounds";
import { AlertTitle } from "../../components/Overlays";
import { EXPR, HAND, Victim } from "../../components/Victim";
import { COLORS } from "../../config/brand";
import { FONTS } from "../../config/fonts";

/** Capa vertical do vídeo do auxílio-doença. */
export const Thumbnail: React.FC = () => {
  const k = 900 / 500;
  return (
    <AbsoluteFill style={{ background: COLORS.navy }}>
      <WorkplaceBackdrop mood="alert" />
      <Particles count={12} />
      <Victim
        look="joao"
        hardHat
        phone={false}
        style={{ position: "absolute", left: 540 - 250 * k, top: 1070 - 246 * k, width: 500 * k, height: 720 * k }}
        expr={[{ at: 0, v: EXPR.sick }]}
        sick={[{ at: 0, v: 1 }]}
        left={[{ at: 0, v: HAND.lCheer }]}
        right={[{ at: 0, v: HAND.rRest }]}
        bandage={[{ at: 0, v: 1 }]}
      />
      <AlertTitle at={-60} top={220} pill="VOCÊ TEM DIREITO?" tone="gold" line1="AUXÍLIO-" line2="DOENÇA" size2={140} />
      <AbsoluteFill style={{ top: 1440, alignItems: "center" }}>
        <div style={{ padding: "18px 36px", borderRadius: 20, background: "rgba(11,20,38,.92)", border: `3px solid ${COLORS.gold}`, fontFamily: FONTS.display, fontWeight: 900, fontSize: 56, color: COLORS.white, textAlign: "center", lineHeight: 1.1 }}>
          Doente ou acidentado
          <br />
          <span style={{ color: COLORS.gold }}>e sem poder trabalhar?</span>
        </div>
      </AbsoluteFill>
      <FilmFinish />
    </AbsoluteFill>
  );
};
