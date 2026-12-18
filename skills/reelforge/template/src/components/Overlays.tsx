import React from "react";
import { AbsoluteFill, interpolate, random, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { ease, enter, SPRINGS } from "../animations/motion";
import { COLORS, DISCLAIMER, BRAND } from "../config/brand";
import { FONTS } from "../config/fonts";

/** Balança (usada no exemplo de conteúdo jurídico), em linha. */
export const ScalesMark: React.FC<{ size?: number; color?: string; draw?: number }> = ({ size = 120, color = COLORS.gold, draw = 1 }) => {
  const len = 900;
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" fill="none" stroke={color} strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round">
      <g strokeDasharray={len} strokeDashoffset={len * (1 - draw)}>
        <path d="M60 14 V100" />
        <path d="M40 100 H80" />
        <path d="M22 30 H98" />
        <circle cx="60" cy="14" r="4" />
        <path d="M22 30 L10 64 H34 Z" />
        <path d="M98 30 L86 64 H110 Z" />
        <path d="M10 64 Q22 76 34 64" />
        <path d="M86 64 Q98 76 110 64" />
      </g>
    </svg>
  );
};

/** "GOLPE DO CONSÓRCIO": faixa de alerta com tipografia cinética, glitch RGB moderado. */
export const AlertTitle: React.FC<{ at: number; top?: number; line1?: string; line2?: string; pill?: string; tone?: "alert" | "gold"; size2?: number }> = ({ at, top = 260, line1 = "GOLPE DO", line2 = "CONSÓRCIO", pill = "ALERTA", tone = "alert", size2 = 132 }) => {
  const accent = tone === "alert" ? COLORS.red : COLORS.gold;
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = enter(frame, fps, at, SPRINGS.slam);
  const f = frame - at;
  const glitch = f >= 0 && f < 10 ? (random(`g-${f}`) - 0.5) * 18 : f > 0 && f % 47 < 2 ? (random(`gg-${f}`) - 0.5) * 8 : 0;
  const tape = ease(frame, [at - 4, at + 8], [0, 1]);
  const pulse = 0.5 + 0.5 * Math.sin((frame / fps) * 5);
  if (frame < at - 4) return null;
  const word = (text: string, size: number, delay: number, color: string) => {
    const q = enter(frame, fps, at + delay, SPRINGS.slam);
    return (
      <div style={{ position: "relative", fontFamily: FONTS.display, fontWeight: 900, fontSize: size, lineHeight: 0.95, letterSpacing: -2, color, transform: `scale(${interpolate(q, [0, 1], [2.2, 1])})`, opacity: q, filter: `blur(${(1 - q) * 10}px)` }}>
        <span style={{ position: "absolute", left: glitch, top: 0, color: "#00E5FF", opacity: glitch ? 0.55 : 0, mixBlendMode: "screen" }}>{text}</span>
        <span style={{ position: "absolute", left: -glitch, top: 0, color: COLORS.red, opacity: glitch ? 0.7 : 0, mixBlendMode: "screen" }}>{text}</span>
        <span style={{ position: "relative", textShadow: "0 10px 40px rgba(0,0,0,.6)" }}>{text}</span>
      </div>
    );
  };
  return (
    <AbsoluteFill style={{ alignItems: "center", top }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "12px 26px", borderRadius: 999, background: accent, transform: `scaleX(${tape})`, boxShadow: `0 0 ${30 + pulse * 30}px ${tone === "alert" ? "rgba(229,57,53,.6)" : "rgba(197,165,114,.55)"}`, marginBottom: 22 }}>
        {tone === "alert" ? <svg width="40" height="40" viewBox="0 0 24 24"><path d="M12 2 L23 21 H1 Z" fill="#fff" /><rect x="11" y="8" width="2" height="7" fill={COLORS.red} /><rect x="11" y="16.5" width="2" height="2" fill={COLORS.red} /></svg> : <ScalesMark size={40} color={COLORS.navy} />}
        <span style={{ fontFamily: FONTS.display, fontWeight: 800, fontSize: 38, letterSpacing: 6, color: tone === "alert" ? "#fff" : COLORS.navy }}>{pill}</span>
      </div>
      {word(line1, 112, 2, COLORS.white)}
      {word(line2, size2, 6, accent)}
      <div style={{ width: 520 * p, height: 6, background: `linear-gradient(90deg, transparent, ${COLORS.gold}, transparent)`, marginTop: 20 }} />
    </AbsoluteFill>
  );
};

/** Carimbo/etiqueta de destaque (ex.: CRÉDITO APROVADO). */
export const Stamp: React.FC<{ at: number; text: string; color?: string; x: number; y: number; rotate?: number; size?: number; strike?: number }> = ({
  at, text, color = COLORS.gold, x, y, rotate = -8, size = 64, strike,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = enter(frame, fps, at, SPRINGS.slam);
  if (frame < at) return null;
  const s = strike !== undefined ? ease(frame, [strike, strike + 10], [0, 1]) : 0;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%,-50%) rotate(${rotate}deg) scale(${interpolate(p, [0, 1], [1.8, 1])})`,
        opacity: Math.min(1, p * 1.4),
        padding: "14px 28px",
        border: `6px solid ${color}`,
        borderRadius: 14,
        color,
        fontFamily: FONTS.display,
        fontWeight: 900,
        fontSize: size,
        letterSpacing: 2,
        whiteSpace: "nowrap",
        background: "rgba(11,20,38,.72)",
        boxShadow: `0 0 40px ${color}55, inset 0 0 20px ${color}33`,
      }}
    >
      {text}
      {strike !== undefined ? (
        <div style={{ position: "absolute", left: -10, right: -10, top: "50%", height: 10, background: COLORS.red, transform: `scaleX(${s}) rotate(-4deg)`, transformOrigin: "left", boxShadow: "0 0 20px rgba(229,57,53,.8)" }} />
      ) : null}
    </div>
  );
};

/** Lower third com nome, perfil e slogan (dados centralizados em config/brand.ts). */
export const LowerThird: React.FC<{ at: number; outAt: number; top?: number }> = ({ at, outAt, top = 1080 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = enter(frame, fps, at, SPRINGS.smooth) - enter(frame, fps, outAt, SPRINGS.smooth);
  if (p <= 0.001) return null;
  return (
    <div style={{ position: "absolute", left: 70, top, display: "flex", alignItems: "stretch", gap: 0, opacity: Math.min(1, p * 1.5) }}>
      <div style={{ width: 10, background: COLORS.gold, transform: `scaleY(${p})`, transformOrigin: "top" }} />
      <div style={{ overflow: "hidden", clipPath: `inset(0 ${100 - p * 100}% 0 0)`, background: "linear-gradient(90deg, rgba(11,20,38,.94), rgba(11,20,38,.75))", padding: "14px 30px", backdropFilter: "blur(6px)", borderRight: `1px solid ${COLORS.gold}55` }}>
        <div style={{ fontFamily: FONTS.display, fontWeight: 800, fontSize: 40, color: COLORS.white }}>{BRAND.name}</div>
        <div style={{ fontFamily: FONTS.body, fontWeight: 700, fontSize: 26, color: COLORS.gold, letterSpacing: 1.2, marginTop: 4 }}>
          {BRAND.handle}
        </div>
        <div style={{ fontFamily: FONTS.body, fontWeight: 600, fontSize: 22, color: COLORS.offWhite, opacity: 0.8, marginTop: 2 }}>{BRAND.tagline}</div>
      </div>
    </div>
  );
};

/** Selo genérico da marca: botão de play num círculo, desenhado em linha. */
export const BrandMark: React.FC<{ size?: number; color?: string; draw?: number }> = ({ size = 120, color = COLORS.gold, draw = 1 }) => {
  const len = 600;
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" fill="none" stroke={color} strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round">
      <g strokeDasharray={len} strokeDashoffset={len * (1 - draw)}>
        <circle cx="60" cy="60" r="48" />
        <path d="M50 40 L82 60 L50 80 Z" />
      </g>
    </svg>
  );
};

/** Cartão elegante para citações (dado, regra, fonte). Ícones: book, check, alert, scales. */
export const LawCard: React.FC<{
  at: number;
  outAt?: number;
  kicker: string;
  title: string;
  body: string;
  source: string;
  tone?: "gold" | "red" | "green";
  top: number;
  icon?: "check" | "alert" | "book" | "scales";
}> = ({ at, outAt, kicker, title, body, source, tone = "gold", top, icon = "book" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pin = enter(frame, fps, at, SPRINGS.snappy);
  const pout = outAt !== undefined ? enter(frame, fps, outAt, SPRINGS.smooth) : 0;
  const p = pin - pout;
  if (frame < at || p <= 0.001) return null;
  const c = tone === "gold" ? COLORS.gold : tone === "red" ? COLORS.red : COLORS.green;
  const prev = enter(frame - 1, fps, at, SPRINGS.snappy);
  const blur = Math.min(12, Math.abs(pin - prev) * 60);
  return (
    <div
      style={{
        position: "absolute",
        left: 70,
        right: 110,
        top,
        transform: `translateX(${(1 - pin) * 260 + pout * -200}px) perspective(1200px) rotateY(${(1 - pin) * -18}deg)`,
        opacity: p,
        filter: `blur(${blur}px)`,
        background: "linear-gradient(135deg, rgba(28,46,82,.96), rgba(11,20,38,.96))",
        border: `2px solid ${c}88`,
        borderRadius: 26,
        padding: "30px 36px",
        boxShadow: `0 30px 80px rgba(0,0,0,.55), 0 0 0 1px rgba(255,255,255,.04) inset, 0 0 60px ${c}22`,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <div style={{ width: 56, height: 56, borderRadius: 14, background: `${c}22`, border: `2px solid ${c}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
          {icon === "check" ? (
            <svg width="32" height="32" viewBox="0 0 24 24"><path d="M5 12.5 L10 17 L19 7" stroke={c} strokeWidth="3" fill="none" strokeLinecap="round" /></svg>
          ) : icon === "alert" ? (
            <svg width="32" height="32" viewBox="0 0 24 24"><path d="M12 3 L22 20 H2 Z" stroke={c} strokeWidth="2.4" fill="none" strokeLinejoin="round" /><path d="M12 9 V14" stroke={c} strokeWidth="2.6" strokeLinecap="round" /><circle cx="12" cy="17" r="1.4" fill={c} /></svg>
          ) : icon === "scales" ? (
            <ScalesMark size={40} color={c} />
          ) : (
            <svg width="32" height="32" viewBox="0 0 24 24"><path d="M4 5 Q8 3 12 5.5 Q16 3 20 5 V19 Q16 17 12 19.5 Q8 17 4 19 Z" stroke={c} strokeWidth="2.2" fill="none" strokeLinejoin="round" /><path d="M12 5.5 V19.5" stroke={c} strokeWidth="2.2" /></svg>
          )}
        </div>
        <div style={{ fontFamily: FONTS.body, fontWeight: 800, fontSize: 26, letterSpacing: 3, color: c, textTransform: "uppercase" }}>{kicker}</div>
      </div>
      <div style={{ fontFamily: FONTS.display, fontWeight: 800, fontSize: 50, color: COLORS.white, marginTop: 16, lineHeight: 1.08 }}>{title}</div>
      <div style={{ fontFamily: FONTS.body, fontWeight: 600, fontSize: 34, color: COLORS.offWhite, marginTop: 12, lineHeight: 1.3, opacity: 0.92 }}>{body}</div>
      <div style={{ fontFamily: FONTS.body, fontWeight: 700, fontSize: 24, color: c, marginTop: 16, opacity: 0.9 }}>{source}</div>
    </div>
  );
};

/** Transição entre cenas: varredura de luz dourada + flash curto (sincronizada a um whoosh). */
export const LightSweep: React.FC<{ at: number; color?: string }> = ({ at, color = COLORS.goldLight }) => {
  const frame = useCurrentFrame();
  const f = frame - at;
  if (f < -6 || f > 14) return null;
  const x = interpolate(f, [-6, 14], [-1400, 1600]);
  const flash = interpolate(f, [-2, 0, 5], [0, 0.55, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", top: -400, left: x, width: 360, height: 2800, transform: "rotate(18deg)", background: `linear-gradient(90deg, transparent, ${color}66, #fff9, ${color}66, transparent)`, filter: "blur(18px)", mixBlendMode: "screen" }} />
      <AbsoluteFill style={{ background: "#fff", opacity: flash, mixBlendMode: "screen" }} />
    </AbsoluteFill>
  );
};

/** Pulso vermelho de alerta nas bordas. */
export const AlertPulse: React.FC<{ at: number; duration?: number }> = ({ at, duration = 18 }) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame - at, [0, 3, duration], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  if (o <= 0) return null;
  return <AbsoluteFill style={{ boxShadow: `inset 0 0 220px 40px rgba(229,57,53,${0.75 * o})`, pointerEvents: "none" }} />;
};

/** Título final dourado (ex.: SIGA PARA MAIS). */
export const GoldTitle: React.FC<{ at: number; lines: string[]; top: number; size?: number }> = ({ at, lines, top, size = 104 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < at) return null;
  return (
    <AbsoluteFill style={{ top, alignItems: "center" }}>
      {lines.map((l, i) => {
        const p = spring({ frame: frame - at - i * 5, fps, config: SPRINGS.smooth });
        return (
          <div key={i} style={{ overflow: "hidden", padding: "0 10px" }}>
            <div
              style={{
                fontFamily: FONTS.display,
                fontWeight: 900,
                fontSize: size,
                lineHeight: 1.02,
                letterSpacing: -1,
                transform: `translateY(${(1 - p) * 110}%)`,
                backgroundImage: `linear-gradient(100deg, ${COLORS.goldDark} 0%, ${COLORS.goldLight} ${30 + ((frame - at) % 90)}%, ${COLORS.gold} 100%)`,
                WebkitBackgroundClip: "text",
                backgroundClip: "text",
                color: "transparent",
                filter: "drop-shadow(0 8px 30px rgba(0,0,0,.6))",
              }}
            >
              {l}
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/** Anzol que desce, "fisga" um alvo e puxa para cima (metáfora de isca, armadilha, golpe). */
export const FishingHook: React.FC<{ x: number; y: number; at: number; pullAt: number }> = ({ x, y, at, pullAt }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < at) return null;
  const down = spring({ frame: frame - at, fps, config: { damping: 12, stiffness: 90 } });
  const up = spring({ frame: frame - pullAt, fps, config: { damping: 16, stiffness: 70 } });
  const hy = -120 + (y + 120) * down - up * (y + 400);
  const sway = Math.sin(frame / 7) * 4 * (1 - up);
  return (
    <svg width="1080" height="1920" style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none", opacity: Math.max(0, 1 - up * 2.2) }}>
      <line x1={x + sway} y1={-10} x2={x + sway} y2={hy} stroke="#D9DEE6" strokeWidth={3} opacity={0.85} />
      <g transform={`translate(${x + sway} ${hy}) scale(1.5)`}>
        <path d="M 0 0 V 46 Q 0 78 -28 78 Q -52 78 -52 52 L -40 62" stroke="#C9CED6" strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M -52 52 L -40 46" stroke="#C9CED6" strokeWidth={8} strokeLinecap="round" />
        <circle cx={0} cy={0} r={8} fill="none" stroke="#C9CED6" strokeWidth={5} />
      </g>
    </svg>
  );
};

/** Balão de notificação que sai do celular (pode ser fisgado e virar alerta). */
export const NotifBubble: React.FC<{ x: number; y: number; at: number; text: string; turnRedAt?: number; pullAt?: number; hookY?: number }> = ({ x, y, at, text, turnRedAt, pullAt, hookY = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < at) return null;
  const p = spring({ frame: frame - at, fps, config: SPRINGS.bouncy });
  const red = turnRedAt !== undefined && frame >= turnRedAt;
  const up = pullAt !== undefined ? spring({ frame: frame - pullAt, fps, config: { damping: 16, stiffness: 70 } }) : 0;
  const shake = red && frame - (turnRedAt ?? 0) < 12 ? Math.sin(frame * 3) * 8 : 0;
  return (
    <div
      style={{
        position: "absolute",
        left: x + shake,
        top: y - up * (y + 400 + hookY),
        transform: `translate(-50%,-50%) scale(${p}) rotate(${-3 + up * 8}deg)`,
        opacity: Math.max(0, 1 - up * 2.2),
        maxWidth: 560,
        padding: "22px 28px",
        borderRadius: 26,
        background: red ? COLORS.red : "#FFFFFF",
        color: red ? "#fff" : COLORS.navy,
        fontFamily: FONTS.body,
        fontWeight: 800,
        fontSize: 36,
        lineHeight: 1.2,
        boxShadow: red ? "0 0 60px rgba(229,57,53,.7)" : "0 24px 60px rgba(0,0,0,.45)",
        display: "flex",
        gap: 16,
        alignItems: "center",
      }}
    >
      <div style={{ width: 56, height: 56, flex: "0 0 56px", borderRadius: 14, background: red ? "#fff" : "#1F6E5A", color: red ? COLORS.red : "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONTS.display, fontWeight: 900, fontSize: red ? 40 : 24 }}>
        {red ? "!" : "R$"}
      </div>
      <span>{red ? "GOLPE" : text}</span>
    </div>
  );
};

/** Caixa que cai e o "impacto" (acidente de trabalho). */
export const FallingBox: React.FC<{ x: number; y: number; at: number }> = ({ x, y, at }) => {
  const frame = useCurrentFrame();
  const f = frame - at;
  if (f < -12) return null;
  const fall = Math.min(1, Math.max(0, (f + 12) / 12));
  const yy = -200 + (y + 200) * fall * fall;
  const bounce = f > 0 ? Math.abs(Math.sin(f / 3)) * Math.exp(-f / 6) * 40 : 0;
  const rot = f > 0 ? 12 + Math.exp(-f / 8) * 10 : fall * 25;
  const burst = f >= 0 && f < 16 ? 1 - f / 16 : 0;
  const fade = f > 40 ? Math.max(0, 1 - (f - 40) / 15) : 1;
  return (
    <svg width="1080" height="1920" style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none", opacity: fade }}>
      {burst > 0 ? (
        <g transform={`translate(${x} ${y + 60}) scale(${1.4 - burst * 0.4})`} opacity={burst}>
          {Array.from({ length: 10 }).map((_, k) => {
            const a = (k / 10) * Math.PI * 2;
            return <line key={k} x1={Math.cos(a) * 60} y1={Math.sin(a) * 60} x2={Math.cos(a) * 130} y2={Math.sin(a) * 130} stroke="#F2C94C" strokeWidth={10} strokeLinecap="round" />;
          })}
          <circle r={50} fill="#FFFFFF" opacity={0.85} />
        </g>
      ) : null}
      <g transform={`translate(${x} ${yy - bounce}) rotate(${rot})`}>
        <rect x={-80} y={-70} width={160} height={140} rx={8} fill="#B98A55" stroke="#8F6538" strokeWidth={8} />
        <rect x={-80} y={-18} width={160} height={14} fill="#8F6538" />
        <path d="M -30 30 L 0 10 L 30 30" stroke="#8F6538" strokeWidth={6} fill="none" />
      </g>
    </svg>
  );
};

/** Cartão final padrão: selo, chamada (BRAND.cta), assinatura do criador e aviso. */
export const EndCard: React.FC<{ progress: number; drawFrom: number; title?: string; mark?: "brand" | "scales" }> = ({ progress, drawFrom, title = BRAND.cta, mark = "brand" }) => {
  const frame = useCurrentFrame();
  if (progress <= 0) return null;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(90% 60% at 50% 45%, rgba(28,46,82,${0.96 * progress}), rgba(5,10,20,${progress}))`, alignItems: "center", justifyContent: "center" }}>
      <div style={{ opacity: progress, transform: `translateY(${(1 - progress) * 40}px)`, display: "flex", flexDirection: "column", alignItems: "center" }}>
        {mark === "scales" ? <ScalesMark size={170} draw={ease(frame, [drawFrom, drawFrom + 30], [0, 1])} /> : <BrandMark size={170} draw={ease(frame, [drawFrom, drawFrom + 30], [0, 1])} />}
        <div style={{ fontFamily: FONTS.display, fontWeight: 900, fontSize: 70, color: COLORS.gold, marginTop: 30, letterSpacing: 1, textAlign: "center" }}>{title}</div>
        <div style={{ width: 380, height: 2, background: COLORS.gold, opacity: 0.6, margin: "28px 0" }} />
        <div style={{ fontFamily: FONTS.display, fontWeight: 800, fontSize: 46, color: COLORS.white }}>{BRAND.name}</div>
        <div style={{ fontFamily: FONTS.body, fontWeight: 700, fontSize: 32, color: COLORS.goldLight, marginTop: 8 }}>{BRAND.handle}</div>
        <div style={{ fontFamily: FONTS.body, fontWeight: 600, fontSize: 30, color: COLORS.offWhite, marginTop: 6, opacity: 0.85 }}>{BRAND.tagline}</div>
        <div style={{ fontFamily: FONTS.body, fontWeight: 600, fontSize: 24, color: COLORS.offWhite, marginTop: 60, opacity: 0.6 }}>{DISCLAIMER}</div>
      </div>
    </AbsoluteFill>
  );
};
