import React from "react";
import { AbsoluteFill } from "remotion";
import { FilmFinish, HomeBackdrop, Particles } from "../../components/Backgrounds";
import { AlertTitle, FishingHook, NotifBubble } from "../../components/Overlays";
import { EXPR, HAND, Victim } from "../../components/Victim";
import { COLORS } from "../../config/brand";
import { FONTS } from "../../config/fonts";

/** Thumbnail vertical (capa do Reels/TikTok), 1080×1920. */
export const Thumbnail: React.FC = () => {
  const k = 900 / 500;
  return (
    <AbsoluteFill style={{ background: COLORS.navy }}>
      <HomeBackdrop mood="alert" />
      <Particles count={14} />
      <Victim
        style={{ position: "absolute", left: 540 - 250 * k, top: 1060 - 246 * k, width: 500 * k, height: 720 * k }}
        expr={[{ at: 0, v: EXPR.shocked }]}
        left={[{ at: 0, v: HAND.lCheek }]}
        right={[{ at: 0, v: HAND.rShow }]}
        screen={[{ at: 0, v: "alert" }]}
      />
      <FishingHook x={600} y={522} at={-200} pullAt={10000} />
      <NotifBubble x={560} y={660} at={-200} text="" turnRedAt={-200} />
      <AlertTitle at={-60} top={220} />
      <AbsoluteFill style={{ top: 1440, alignItems: "center" }}>
        <div style={{ padding: "18px 36px", borderRadius: 20, background: "rgba(11,20,38,.92)", border: `3px solid ${COLORS.gold}`, fontFamily: FONTS.display, fontWeight: 900, fontSize: 58, color: COLORS.white, textAlign: "center", lineHeight: 1.1 }}>
          “Contemplação <span style={{ color: COLORS.red }}>garantida</span>”?
          <br />
          <span style={{ color: COLORS.gold }}>Saiba seus direitos</span>
        </div>
      </AbsoluteFill>
      <FilmFinish />
    </AbsoluteFill>
  );
};
