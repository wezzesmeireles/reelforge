import React from "react";
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { ease } from "../../../animations/motion";
import { HomeBackdrop, Particles } from "../../../components/Backgrounds";
import { Icon } from "../../../components/BRoll";
import { CharacterShot } from "../../../components/CharacterShot";
import { GoldTitle, LowerThird, ScalesMark } from "../../../components/Overlays";
import { EXPR, HAND } from "../../../components/Victim";
import { COLORS, DISCLAIMER, BRAND } from "../../../config/brand";
import { FONTS } from "../../../config/fonts";
import { cueFrame, scene, sceneFrames, sec } from "../timeline";

const ID = "s06-encerramento";

/**
 * Cena 06 — Encerramento. A pessoa, agora informada, fica tranquila e
 * decidida; CONHEÇA SEUS DIREITOS; ela mostra o celular para compartilhar;
 * cartão final com a identificação do criador.
 */
export const S06Encerramento: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = scene(ID);
  const { duration } = sceneFrames(ID);
  const conhecer = cueFrame(ID, "conhecer");
  const proteger = cueFrame(ID, "proteger");
  const compartilhe = cueFrame(ID, "compartilhe");
  const endCard = sec(s.voiceEnd - s.start) + 4;
  const share = spring({ frame: frame - compartilhe, fps, config: { damping: 14 } });
  const end = ease(frame, [endCard, endCard + 14], [0, 1]);
  return (
    <AbsoluteFill>
      <HomeBackdrop mood="calm" />
      <Particles count={22} />
      <CharacterShot
        faceY={1060}
        width={840}
        duration={duration}
        zoomFrom={1}
        zoomTo={1.07}
        expr={[
          { at: 0, v: EXPR.thinking },
          { at: conhecer, v: EXPR.relieved },
          { at: proteger, v: EXPR.determined },
          { at: compartilhe, v: EXPR.happy },
        ]}
        left={[
          { at: 0, v: HAND.lChin },
          { at: conhecer, v: HAND.lChest },
          { at: compartilhe, v: HAND.lCheer },
        ]}
        right={[
          { at: 0, v: HAND.rRest },
          { at: proteger, v: HAND.rPhone },
          { at: compartilhe, v: HAND.rShow },
        ]}
        screen={[
          { at: 0, v: "off" },
          { at: proteger, v: "shield" },
          { at: compartilhe, v: "share" },
        ]}
      />
      <LowerThird at={6} outAt={conhecer - 6} top={300} />
      <GoldTitle at={conhecer} lines={["CONHEÇA", "SEUS DIREITOS"]} top={225} size={100} />
      {frame >= compartilhe ? (
        <div
          style={{
            position: "absolute",
            left: 540,
            top: 610,
            transform: `translate(-50%,-50%) scale(${share})`,
            display: "flex",
            alignItems: "center",
            gap: 16,
            padding: "16px 32px",
            borderRadius: 999,
            background: "rgba(11,20,38,.9)",
            border: `2px solid ${COLORS.gold}`,
            fontFamily: FONTS.display,
            fontWeight: 800,
            fontSize: 36,
            color: COLORS.white,
            whiteSpace: "nowrap",
            opacity: 1 - end,
          }}
        >
          <Icon name="share" size={44} /> Compartilhe com quem precisa
        </div>
      ) : null}

      {/* cartão final */}
      {end > 0 ? (
        <AbsoluteFill style={{ background: `radial-gradient(90% 60% at 50% 45%, rgba(28,46,82,${0.96 * end}), rgba(5,10,20,${end}))`, alignItems: "center", justifyContent: "center" }}>
          <div style={{ opacity: end, transform: `translateY(${(1 - end) * 40}px)`, display: "flex", flexDirection: "column", alignItems: "center" }}>
            <ScalesMark size={170} draw={ease(frame, [endCard, endCard + 30], [0, 1])} />
            <div style={{ fontFamily: FONTS.display, fontWeight: 900, fontSize: 70, color: COLORS.gold, marginTop: 30, letterSpacing: 1 }}>CONHEÇA SEUS DIREITOS</div>
            <div style={{ width: 380, height: 2, background: COLORS.gold, opacity: 0.6, margin: "28px 0" }} />
            <div style={{ fontFamily: FONTS.display, fontWeight: 800, fontSize: 46, color: COLORS.white }}>{BRAND.name}</div>
            <div style={{ fontFamily: FONTS.body, fontWeight: 700, fontSize: 32, color: COLORS.goldLight, marginTop: 8 }}>{BRAND.handle}</div>
            <div style={{ fontFamily: FONTS.body, fontWeight: 600, fontSize: 30, color: COLORS.offWhite, marginTop: 6, opacity: 0.85 }}>{BRAND.tagline}</div>
            <div style={{ fontFamily: FONTS.body, fontWeight: 600, fontSize: 24, color: COLORS.offWhite, marginTop: 60, opacity: 0.6 }}>{DISCLAIMER}</div>
          </div>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};
