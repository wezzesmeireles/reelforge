/** Peças 2D do vídeo 3D do golpe do consórcio (sobrepostas à cena 3D). */
import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { ease, enter, SPRINGS } from "../../animations/motion";
import { COLORS } from "../../config/brand";
import { FONTS } from "../../config/fonts";

/** Some com fade entre dois frames (para trocar títulos no mesmo lugar). */
export const Window: React.FC<{ from: number; to?: number; children: React.ReactNode }> = ({ from, to = 1e9, children }) => {
  const frame = useCurrentFrame();
  if (frame < from - 1 || frame > to + 8) return null;
  const o = ease(frame, [to - 2, to + 6], [1, 0]);
  return <AbsoluteFill style={{ opacity: o, transform: `translateY(${(1 - o) * -30}px)` }}>{children}</AbsoluteFill>;
};

/** Etiqueta de etapa no topo ("1 · A PROMESSA"). */
export const StepPill: React.FC<{ at: number; n: string; text: string; tone?: "gold" | "red"; top?: number }> = ({ at, n, text, tone = "gold", top = 250 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - at, fps, config: SPRINGS.bouncy });
  if (frame < at) return null;
  const c = tone === "red" ? COLORS.red : COLORS.gold;
  return (
    <AbsoluteFill style={{ top, alignItems: "center" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18, padding: "14px 30px 14px 16px", borderRadius: 999, background: "rgba(11,20,38,.9)", border: `3px solid ${c}`, boxShadow: `0 0 40px ${c}55`, transform: `scale(${p})` }}>
        <span style={{ width: 62, height: 62, borderRadius: 31, background: c, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONTS.display, fontWeight: 900, fontSize: 36, color: tone === "red" ? "#fff" : COLORS.navy }}>{n}</span>
        <span style={{ fontFamily: FONTS.display, fontWeight: 900, fontSize: 54, color: COLORS.white, letterSpacing: 1 }}>{text}</span>
      </div>
    </AbsoluteFill>
  );
};

/** Pergunta final de engajamento + "comenta aí" (o último quadro continua em movimento). */
export const QuestionCard: React.FC<{ at: number; ctaAt: number; top?: number }> = ({ at, ctaAt, top = 230 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = enter(frame, fps, at, SPRINGS.slam);
  const c = enter(frame, fps, ctaAt, SPRINGS.bouncy);
  if (frame < at - 2) return null;
  const bob = Math.sin(frame / 6) * 8;
  return (
    <AbsoluteFill style={{ top, alignItems: "center" }}>
      <div style={{ width: 900, padding: "34px 40px", borderRadius: 34, background: "linear-gradient(160deg, rgba(28,46,82,.96), rgba(11,20,38,.96))", border: `2px solid ${COLORS.gold}88`, boxShadow: "0 40px 100px rgba(0,0,0,.55)", transform: `scale(${interpolate(p, [0, 1], [0.7, 1])})`, opacity: p, textAlign: "center" }}>
        <div style={{ fontFamily: FONTS.body, fontWeight: 800, fontSize: 28, letterSpacing: 4, color: COLORS.gold }}>ME CONTA</div>
        <div style={{ fontFamily: FONTS.display, fontWeight: 900, fontSize: 64, lineHeight: 1.08, color: COLORS.white, marginTop: 10 }}>
          Você já recebeu uma <span style={{ color: COLORS.gold }}>proposta assim?</span>
        </div>
      </div>
      {frame >= ctaAt ? (
        <div style={{ marginTop: 26, padding: "16px 40px", borderRadius: 999, background: COLORS.gold, fontFamily: FONTS.display, fontWeight: 900, fontSize: 52, color: COLORS.navy, transform: `scale(${c}) translateY(${bob}px)`, boxShadow: `0 0 50px ${COLORS.gold}88` }}>
          COMENTA AÍ ↓
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
