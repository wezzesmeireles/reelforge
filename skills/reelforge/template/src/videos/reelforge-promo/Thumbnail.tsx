import React from "react";
import { AbsoluteFill } from "remotion";
import { FilmFinish, GraphicBackdrop, Particles } from "../../components/Backgrounds";
import { BrandMark } from "../../components/Overlays";
import { EXPR, HAND, Victim } from "../../components/Victim";
import { COLORS } from "./palette";
import { FONTS } from "../../config/fonts";
import { GRAD, HookTitle } from "./ui";

/** Capa vertical do Reels de divulgação do ReelForge. */
export const Thumbnail: React.FC = () => {
  const k = 900 / 500;
  return (
    <AbsoluteFill style={{ background: COLORS.navy }}>
      <GraphicBackdrop accent={COLORS.violet} />
      <Particles count={24} />
      <Victim
        look="ana"
        style={{ position: "absolute", left: 540 - 250 * k, top: 1110 - 246 * k, width: 500 * k, height: 720 * k }}
        expr={[{ at: 0, v: EXPR.excited }]}
        left={[{ at: 0, v: HAND.lUp }]}
        right={[{ at: 0, v: HAND.rShow }]}
        screen={[{ at: 0, v: "share" }]}
      />
      <HookTitle at={-60} pill="SKILL GRÁTIS" line1="REELS COM IA" line2="SÓ PEDINDO" top={300} />
      <AbsoluteFill style={{ top: 1450, alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18, padding: "18px 36px", borderRadius: 26, background: "rgba(12,10,29,.92)", border: `3px solid ${COLORS.violet}`, boxShadow: `0 0 60px ${COLORS.violet}66` }}>
          <BrandMark size={70} color={COLORS.gold} />
          <span style={{ fontFamily: FONTS.display, fontWeight: 900, fontSize: 72, letterSpacing: -2, background: GRAD, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>ReelForge</span>
        </div>
      </AbsoluteFill>
      <FilmFinish />
    </AbsoluteFill>
  );
};
