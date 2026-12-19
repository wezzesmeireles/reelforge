/**
 * Peças visuais do Reels de divulgação do ReelForge (paleta violeta + ciano).
 * Todos os tempos são frames relativos à cena, vindos de cueFrame().
 */
import React from "react";
import { AbsoluteFill, interpolate, random, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Key } from "../../animations/keyframes";
import { ease, enter, SPRINGS } from "../../animations/motion";
import { CharacterShot } from "../../components/CharacterShot";
import { BrandMark } from "../../components/Overlays";
import { Expr, Pt, Screen, Victim, EXPR, HAND } from "../../components/Victim";
import { COLORS } from "./palette";
import { FONTS } from "../../config/fonts";

export const GRAD = `linear-gradient(100deg, ${COLORS.gold} 0%, ${COLORS.violetLight} 55%, ${COLORS.pink} 100%)`;
const glass: React.CSSProperties = {
  background: "linear-gradient(160deg, rgba(43,31,102,.92), rgba(12,10,29,.94))",
  border: `2px solid ${COLORS.violet}88`,
  boxShadow: `0 40px 110px rgba(0,0,0,.55), 0 0 70px ${COLORS.violet}33`,
  borderRadius: 34,
};
const gradText = (size: number, weight = 900): React.CSSProperties => ({
  fontFamily: FONTS.display,
  fontWeight: weight,
  fontSize: size,
  lineHeight: 0.98,
  letterSpacing: -2,
  background: GRAD,
  WebkitBackgroundClip: "text",
  backgroundClip: "text",
  color: "transparent",
});

/** Ana (criadora de conteúdo) reagindo na parte de baixo da tela, com o rosto logo acima da legenda. */
export const AnaReaction: React.FC<{ duration: number; expr: Key<Expr>[]; left: Key<Pt>[]; right: Key<Pt>[]; screen?: Key<Screen>[]; tremble?: Key<number>[]; phone?: boolean }> = ({
  duration,
  phone = true,
  ...rig
}) => <CharacterShot look="ana" phone={phone} faceY={1235} width={560} duration={duration} zoomFrom={1} zoomTo={1.03} {...rig} />;

/* ------------------------------------------------------------------ título do gancho */
export const HookTitle: React.FC<{ at: number; pill: string; line1: string; line2: string; top?: number }> = ({ at, pill, line1, line2, top = 240 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tape = ease(frame, [at - 4, at + 8], [0, 1]);
  if (frame < at - 4) return null;
  const word = (text: string, size: number, delay: number, grad: boolean) => {
    const q = enter(frame, fps, at + delay, SPRINGS.slam);
    const f = frame - at - delay;
    const g = f >= 0 && f < 8 ? (random(`hk-${text}-${f}`) - 0.5) * 16 : 0;
    const style: React.CSSProperties = grad ? gradText(size) : { fontFamily: FONTS.display, fontWeight: 900, fontSize: size, lineHeight: 0.98, letterSpacing: -2, color: COLORS.white };
    return (
      <div style={{ position: "relative", transform: `scale(${interpolate(q, [0, 1], [2.1, 1])}) translateX(${g}px)`, opacity: q, filter: `blur(${(1 - q) * 10}px) drop-shadow(0 12px 40px rgba(0,0,0,.6))` }}>
        <span style={style}>{text}</span>
      </div>
    );
  };
  return (
    <AbsoluteFill style={{ alignItems: "center", top }}>
      <div style={{ padding: "12px 28px", borderRadius: 999, background: COLORS.violet, transform: `scaleX(${tape})`, boxShadow: `0 0 50px ${COLORS.violet}aa`, marginBottom: 22, fontFamily: FONTS.display, fontWeight: 800, fontSize: 36, letterSpacing: 6, color: COLORS.white }}>
        {pill}
      </div>
      {word(line1, 104, 2, false)}
      {word(line2, 128, 6, true)}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ balão de prompt */
export const PromptBubble: React.FC<{ at: number; text: string; x: number; y: number; width?: number }> = ({ at, text, x, y, width = 560 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = enter(frame, fps, at, SPRINGS.bouncy);
  if (frame < at) return null;
  const n = Math.floor(interpolate(frame, [at + 6, at + 6 + text.length * 1.1], [0, text.length], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const caret = Math.floor(frame / 8) % 2 === 0;
  return (
    <div style={{ position: "absolute", left: x, top: y, width, transform: `scale(${p})`, transformOrigin: "0% 100%", opacity: p }}>
      <div style={{ ...glass, borderRadius: "30px 30px 30px 8px", padding: "22px 28px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, fontFamily: FONTS.body, fontWeight: 800, fontSize: 22, letterSpacing: 3, color: COLORS.gold }}>
          <svg width="26" height="26" viewBox="0 0 24 24"><path d="M12 2 L14 9 L21 12 L14 15 L12 22 L10 15 L3 12 L10 9 Z" fill={COLORS.gold} /></svg>
          VOCÊ PEDE
        </div>
        <div style={{ fontFamily: FONTS.caption, fontWeight: 700, fontSize: 38, color: COLORS.white, marginTop: 10, lineHeight: 1.25, minHeight: 96 }}>
          {text.slice(0, n)}
          <span style={{ opacity: caret ? 1 : 0, color: COLORS.gold }}>|</span>
        </div>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ pilha de tarefas */
export const TaskStack: React.FC<{ items: { at: number; label: string }[]; stressAt: number; x: number; y: number }> = ({ items, stressAt, x, y }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const stress = ease(frame, [stressAt, stressAt + 10], [0, 1]);
  return (
    <div style={{ position: "absolute", left: x, top: y, display: "flex", flexDirection: "column", gap: 18 }}>
      {items.map((it, i) => {
        const q = spring({ frame: frame - it.at, fps, config: SPRINGS.bouncy });
        if (frame < it.at) return null;
        const shake = stress * Math.sin(frame * 1.7 + i * 2) * 6;
        const rot = (i % 2 ? 1 : -1) * (2 + i) * (0.4 + stress);
        const c = stress > 0.5 ? COLORS.red : COLORS.violet;
        return (
          <div
            key={i}
            style={{
              ...glass,
              borderRadius: 24,
              border: `2px solid ${c}`,
              boxShadow: `0 20px 60px rgba(0,0,0,.5), 0 0 40px ${c}44`,
              padding: "18px 30px",
              display: "flex",
              alignItems: "center",
              gap: 18,
              transform: `translateX(${(1 - q) * -500 + shake}px) rotate(${rot}deg)`,
              fontFamily: FONTS.display,
              fontWeight: 800,
              fontSize: 44,
              color: COLORS.white,
              width: "fit-content",
            }}
          >
            <span style={{ width: 22, height: 22, borderRadius: 6, border: `3px solid ${c}` }} />
            {it.label}
          </div>
        );
      })}
    </div>
  );
};

/* ------------------------------------------------------------------ relógio que dispara */
export const SpinClock: React.FC<{ at: number; daysAt: number; x: number; y: number }> = ({ at, daysAt, x, y }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = enter(frame, fps, at, SPRINGS.bouncy);
  if (frame < at) return null;
  const f = frame - at;
  const fast = ease(frame, [daysAt, daysAt + 10], [0, 1]);
  const minute = f * (14 + fast * 40);
  const hour = minute / 12;
  const days = frame >= daysAt;
  const c = days ? COLORS.red : COLORS.gold;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `scale(${p}) rotate(${(1 - p) * 20}deg)`, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <svg width="300" height="300" viewBox="0 0 200 200">
        <circle cx="100" cy="100" r="88" fill="rgba(12,10,29,.9)" stroke={c} strokeWidth="8" />
        {Array.from({ length: 12 }).map((_, i) => {
          const a = (i / 12) * Math.PI * 2;
          return <line key={i} x1={100 + Math.sin(a) * 70} y1={100 - Math.cos(a) * 70} x2={100 + Math.sin(a) * 80} y2={100 - Math.cos(a) * 80} stroke={COLORS.white} strokeOpacity=".5" strokeWidth="4" strokeLinecap="round" />;
        })}
        <line x1="100" y1="100" x2="100" y2="52" stroke={COLORS.white} strokeWidth="8" strokeLinecap="round" transform={`rotate(${hour} 100 100)`} />
        <line x1="100" y1="100" x2="100" y2="30" stroke={c} strokeWidth="5" strokeLinecap="round" transform={`rotate(${minute} 100 100)`} />
        <circle cx="100" cy="100" r="8" fill={c} />
      </svg>
      <div style={{ marginTop: 10, padding: "10px 30px", borderRadius: 999, background: c, fontFamily: FONTS.display, fontWeight: 900, fontSize: 48, letterSpacing: 4, color: days ? COLORS.white : COLORS.navy, transform: `scale(${days ? 1 + 0.15 * Math.max(0, 1 - (frame - daysAt) / 8) : 1})` }}>
        {days ? "DIAS" : "HORAS"}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ revelação do logo */
export const LogoReveal: React.FC<{ at: number; pillAt: number; freeAt: number; top?: number; scale?: number }> = ({ at, pillAt, freeAt, top = 270, scale = 1 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = enter(frame, fps, at, SPRINGS.slam);
  const pill = enter(frame, fps, pillAt, SPRINGS.bouncy);
  const free = spring({ frame: frame - freeAt, fps, config: SPRINGS.bouncy });
  const shine = interpolate(frame, [at + 6, at + 30], [-120, 220], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  if (frame < at - 2) return null;
  return (
    <AbsoluteFill style={{ alignItems: "center", top, transform: `scale(${scale})`, transformOrigin: "50% 0%" }}>
      <div style={{ transform: `scale(${interpolate(p, [0, 1], [0.4, 1])})`, opacity: p, filter: `drop-shadow(0 0 40px ${COLORS.gold}88)` }}>
        <BrandMark size={150} color={COLORS.gold} draw={ease(frame, [at, at + 24], [0, 1])} />
      </div>
      <div style={{ position: "relative", marginTop: 8, transform: `scale(${interpolate(p, [0, 1], [1.8, 1])})`, opacity: p, filter: `blur(${(1 - p) * 12}px)` }}>
        <span style={gradText(150)}>ReelForge</span>
        <div style={{ position: "absolute", inset: 0, background: `linear-gradient(100deg, transparent ${shine - 20}%, rgba(255,255,255,.75) ${shine}%, transparent ${shine + 20}%)`, mixBlendMode: "overlay", pointerEvents: "none" }} />
        {frame >= freeAt ? (
          <div style={{ position: "absolute", right: -40, top: -46, padding: "10px 22px", borderRadius: 16, background: COLORS.green, fontFamily: FONTS.display, fontWeight: 900, fontSize: 36, color: COLORS.navy, transform: `rotate(12deg) scale(${free})`, boxShadow: `0 0 40px ${COLORS.green}88` }}>
            GRÁTIS
          </div>
        ) : null}
      </div>
      <div style={{ marginTop: 26, padding: "14px 30px", borderRadius: 999, border: `2px solid ${COLORS.gold}`, background: "rgba(46,230,246,.10)", fontFamily: FONTS.display, fontWeight: 800, fontSize: 36, letterSpacing: 4, color: COLORS.goldLight, transform: `translateY(${(1 - pill) * 40}px)`, opacity: pill }}>
        SKILL PARA CLAUDE CODE
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ terminal */
export const Terminal: React.FC<{ at: number; prompt: string; doneAt: number; top: number }> = ({ at, prompt, doneAt, top }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = enter(frame, fps, at, SPRINGS.snappy);
  if (frame < at) return null;
  const n = Math.floor(interpolate(frame, [at + 4, at + 4 + prompt.length * 0.9], [0, prompt.length], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const steps = ["roteiro", "narração", "animação", "render"];
  const prog = ease(frame, [at + 4 + prompt.length * 0.9, doneAt], [0, 1]);
  const done = frame >= doneAt;
  const dq = enter(frame, fps, doneAt, SPRINGS.bouncy);
  return (
    <div style={{ position: "absolute", left: 80, right: 80, top, ...glass, borderRadius: 26, overflow: "hidden", transform: `translateY(${(1 - p) * 120}px)`, opacity: p }}>
      <div style={{ display: "flex", gap: 10, padding: "16px 22px", background: "rgba(255,255,255,.05)", borderBottom: "1px solid rgba(255,255,255,.08)" }}>
        {[COLORS.red, "#FBBF24", COLORS.green].map((c) => (
          <span key={c} style={{ width: 16, height: 16, borderRadius: 8, background: c }} />
        ))}
        <span style={{ marginLeft: 14, fontFamily: FONTS.caption, fontWeight: 600, fontSize: 20, color: "rgba(255,255,255,.5)" }}>claude code</span>
      </div>
      <div style={{ padding: "22px 28px", fontFamily: "Consolas, 'Courier New', monospace", fontSize: 34, color: COLORS.white, lineHeight: 1.45 }}>
        <span style={{ color: COLORS.gold }}>&gt; </span>
        {prompt.slice(0, n)}
        {!done && Math.floor(frame / 8) % 2 === 0 ? <span style={{ color: COLORS.gold }}>▌</span> : null}
        <div style={{ display: "flex", gap: 12, marginTop: 16, flexWrap: "wrap" }}>
          {steps.map((s, i) => {
            const on = prog > (i + 0.5) / steps.length;
            return (
              <span key={s} style={{ fontSize: 24, padding: "6px 14px", borderRadius: 10, background: on ? `${COLORS.violet}55` : "rgba(255,255,255,.05)", color: on ? COLORS.white : "rgba(255,255,255,.35)" }}>
                {on ? "✓ " : "· "}
                {s}
              </span>
            );
          })}
        </div>
        {done ? (
          <div style={{ marginTop: 14, color: COLORS.green, fontWeight: 700, transform: `scale(${0.8 + dq * 0.2})`, transformOrigin: "left", opacity: dq }}>✓ reel.mp4 pronto</div>
        ) : null}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ ícones da linha de produção */
const IconPath: React.FC<{ name: "script" | "mic" | "person" | "cc" | "music"; color: string }> = ({ name, color }) => {
  const s = { stroke: color, strokeWidth: 1.9, fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg width="54" height="54" viewBox="0 0 24 24">
      {name === "script" && (<><path {...s} d="M7 3 H14 L18 7 V21 H7 Z" /><path {...s} d="M14 3 V7 H18 M10 12 H15 M10 16 H15" /></>)}
      {name === "mic" && (<><rect {...s} x="9" y="3" width="6" height="11" rx="3" /><path {...s} d="M5 11 Q5 18 12 18 Q19 18 19 11 M12 18 V21 M8.5 21 H15.5" /></>)}
      {name === "person" && (<><circle {...s} cx="12" cy="7" r="3.5" /><path {...s} d="M5 21 Q5 13 12 13 Q19 13 19 21" /></>)}
      {name === "cc" && (<><rect {...s} x="3" y="5" width="18" height="14" rx="3" /><path {...s} d="M10.5 10 Q9.5 9 8.5 9 Q6.8 9 6.8 12 Q6.8 15 8.5 15 Q9.5 15 10.5 14 M17.2 10 Q16.2 9 15.2 9 Q13.5 9 13.5 12 Q13.5 15 15.2 15 Q16.2 15 17.2 14" /></>)}
      {name === "music" && (<><path {...s} d="M9 18 V6 L20 4 V16" /><circle {...s} cx="6.5" cy="18" r="2.5" /><circle {...s} cx="17.5" cy="16" r="2.5" /></>)}
    </svg>
  );
};

export const Pipeline: React.FC<{ steps: { at: number; label: string; detail: string; icon: "script" | "mic" | "person" | "cc" | "music" }[]; top: number }> = ({ steps, top }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const first = steps[0].at;
  const last = steps[steps.length - 1].at;
  const line = ease(frame, [first, last + 10], [0, 1]);
  return (
    <div style={{ position: "absolute", left: 80, right: 80, top }}>
      <div style={{ position: "absolute", left: 47, top: 50, width: 6, height: (steps.length - 1) * 156, background: "rgba(255,255,255,.08)", borderRadius: 3 }}>
        <div style={{ width: "100%", height: `${line * 100}%`, background: GRAD, borderRadius: 3, boxShadow: `0 0 20px ${COLORS.gold}` }} />
      </div>
      {steps.map((s, i) => {
        const on = frame >= s.at;
        const q = spring({ frame: frame - s.at, fps, config: SPRINGS.bouncy });
        const c = on ? COLORS.gold : "rgba(255,255,255,.25)";
        return (
          <div key={i} style={{ position: "relative", display: "flex", alignItems: "center", gap: 28, height: 156, opacity: on ? 1 : 0.35, transform: `translateX(${on ? (1 - q) * 60 : 0}px)` }}>
            <div style={{ width: 100, height: 100, borderRadius: 28, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", background: on ? "rgba(46,230,246,.14)" : "rgba(255,255,255,.04)", border: `3px solid ${c}`, boxShadow: on ? `0 0 ${30 * q}px ${COLORS.gold}88` : "none", transform: `scale(${on ? 0.85 + 0.15 * q : 0.85})` }}>
              <IconPath name={s.icon} color={c} />
            </div>
            <div>
              <div style={{ fontFamily: FONTS.display, fontWeight: 900, fontSize: 54, color: COLORS.white, lineHeight: 1 }}>{s.label}</div>
              <div style={{ fontFamily: FONTS.body, fontWeight: 600, fontSize: 28, color: on ? COLORS.violetLight : "rgba(255,255,255,.3)", marginTop: 6 }}>{s.detail}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

/* ------------------------------------------------------------------ celular com mini-reels */
export const PhoneMock: React.FC<{ at: number; top: number; scale?: number; caption?: string; stamp?: { at: number; text: string } }> = ({ at, top, scale = 1, caption = "palavra por palavra", stamp }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = enter(frame, fps, at, SPRINGS.snappy);
  if (frame < at - 2) return null;
  const W = 430;
  const H = 860;
  const words = caption.split(" ");
  const wi = Math.floor((frame / 9) % (words.length + 2));
  const sp = stamp ? spring({ frame: frame - stamp.at, fps, config: SPRINGS.slam }) : 0;
  return (
    <AbsoluteFill style={{ alignItems: "center", top }}>
      <div style={{ position: "relative", width: W, height: H, transform: `translateY(${(1 - p) * 400}px) scale(${scale}) rotate(${(1 - p) * -8}deg)`, opacity: p, transformOrigin: "50% 0%" }}>
        <div style={{ position: "absolute", inset: 0, borderRadius: 64, background: "#05040C", border: `4px solid ${COLORS.violet}`, boxShadow: `0 50px 120px rgba(0,0,0,.6), 0 0 80px ${COLORS.violet}55` }} />
        <div style={{ position: "absolute", inset: 16, borderRadius: 50, overflow: "hidden", background: `radial-gradient(120% 70% at 50% 30%, ${COLORS.navyLight}, ${COLORS.navy})` }}>
          <Victim
            look="ana"
            style={{ position: "absolute", left: -15, top: 120, width: 430, height: 619 }}
            expr={[{ at: 0, v: EXPR.happy }, { at: 40, v: EXPR.excited }, { at: 80, v: EXPR.happy }]}
            left={[{ at: 0, v: HAND.lCheer }, { at: 50, v: HAND.lUp }, { at: 95, v: HAND.lCheer }]}
            right={[{ at: 0, v: HAND.rShow }]}
            screen={[{ at: 0, v: "share" }]}
          />
          <div style={{ position: "absolute", top: 46, left: 0, right: 0, textAlign: "center" }}>
            <span style={{ ...gradText(38), letterSpacing: -1 }}>Seu tema aqui</span>
          </div>
          <div style={{ position: "absolute", bottom: 150, left: 20, right: 20, textAlign: "center", fontFamily: FONTS.caption, fontWeight: 800, fontSize: 32, color: COLORS.white, textShadow: "0 3px 10px rgba(0,0,0,.8)" }}>
            {words.map((w, i) => (
              <span key={i} style={{ marginRight: 8, color: i === wi ? COLORS.gold : i < wi ? COLORS.white : "rgba(255,255,255,.35)" }}>
                {w}
              </span>
            ))}
          </div>
          {/* UI do Reels */}
          <div style={{ position: "absolute", right: 18, bottom: 230, display: "flex", flexDirection: "column", gap: 22, alignItems: "center" }}>
            {["♥", "✉", "➤"].map((g) => (
              <span key={g} style={{ fontSize: 34, color: COLORS.white, opacity: 0.85 }}>{g}</span>
            ))}
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 8, background: "rgba(255,255,255,.15)" }}>
            <div style={{ height: "100%", width: `${((frame % 150) / 150) * 100}%`, background: COLORS.white }} />
          </div>
        </div>
        <div style={{ position: "absolute", top: 28, left: W / 2 - 50, width: 100, height: 26, borderRadius: 13, background: "#05040C" }} />
        {stamp && frame >= stamp.at ? (
          <div style={{ position: "absolute", left: -60, right: -60, top: H * 0.38, textAlign: "center", transform: `rotate(-8deg) scale(${interpolate(sp, [0, 1], [2.4, 1])})`, opacity: Math.min(1, sp * 1.4) }}>
            <span style={{ display: "inline-block", padding: "14px 30px", border: `6px solid ${COLORS.gold}`, borderRadius: 18, background: "rgba(12,10,29,.85)", fontFamily: FONTS.display, fontWeight: 900, fontSize: 52, letterSpacing: 2, color: COLORS.gold, boxShadow: `0 0 50px ${COLORS.gold}66` }}>
              {stamp.text}
            </span>
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ chips que pulam */
export const Chip: React.FC<{ at: number; text: string; x: number; y: number; color?: string; rotate?: number; size?: number }> = ({ at, text, x, y, color = COLORS.gold, rotate = 0, size = 40 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const q = spring({ frame: frame - at, fps, config: SPRINGS.bouncy });
  if (frame < at) return null;
  const float = Math.sin((frame + x) / 18) * 6;
  return (
    <div style={{ position: "absolute", left: x, top: y + float, transform: `translate(-50%,-50%) scale(${q}) rotate(${rotate}deg)`, padding: "12px 26px", borderRadius: 999, background: "rgba(12,10,29,.88)", border: `3px solid ${color}`, boxShadow: `0 0 34px ${color}66`, fontFamily: FONTS.display, fontWeight: 900, fontSize: size, color: COLORS.white, whiteSpace: "nowrap" }}>
      {text}
    </div>
  );
};

/* ------------------------------------------------------------------ CTA: comentário do Instagram */
export const CommentCTA: React.FC<{ at: number; typeAt: number; linkAt: number; top: number }> = ({ at, typeAt, linkAt, top }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = enter(frame, fps, at, SPRINGS.slam);
  const word = "REEL";
  const n = Math.floor(interpolate(frame, [typeAt, typeAt + 14], [0, word.length], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const sent = frame >= typeAt + 22;
  const heart = spring({ frame: frame - (typeAt + 22), fps, config: SPRINGS.bouncy });
  const link = enter(frame, fps, linkAt, SPRINGS.bouncy);
  const pulse = 0.5 + 0.5 * Math.sin(frame / 5);
  if (frame < at - 2) return null;
  return (
    <AbsoluteFill style={{ alignItems: "center", top }}>
      <div style={{ fontFamily: FONTS.display, fontWeight: 900, fontSize: 92, color: COLORS.white, letterSpacing: -1, transform: `scale(${interpolate(p, [0, 1], [1.8, 1])})`, opacity: p }}>COMENTE</div>
      <div style={{ transform: `scale(${interpolate(p, [0, 1], [2.4, 1]) * (1 + pulse * 0.03)})`, opacity: p, filter: `drop-shadow(0 0 ${30 + pulse * 30}px ${COLORS.gold}aa)` }}>
        <span style={gradText(230)}>REEL</span>
      </div>
      {/* caixa de comentário estilo Instagram */}
      <div style={{ marginTop: 26, width: 860, ...glass, borderRadius: 999, padding: "18px 22px", display: "flex", alignItems: "center", gap: 18, transform: `translateY(${(1 - p) * 80}px)`, opacity: p }}>
        <div style={{ width: 70, height: 70, borderRadius: 35, background: GRAD, padding: 4 }}>
          <div style={{ width: "100%", height: "100%", borderRadius: 31, background: COLORS.navyMid, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONTS.display, fontWeight: 900, fontSize: 30, color: COLORS.white }}>
            você
          </div>
        </div>
        <div style={{ flex: 1, fontFamily: FONTS.caption, fontWeight: 700, fontSize: 40, color: n ? COLORS.white : "rgba(255,255,255,.4)" }}>
          {n ? word.slice(0, n) : "Adicione um comentário..."}
          {!sent && frame >= typeAt && Math.floor(frame / 7) % 2 === 0 ? <span style={{ color: COLORS.gold }}>|</span> : null}
        </div>
        <div style={{ fontFamily: FONTS.caption, fontWeight: 800, fontSize: 36, color: sent ? "rgba(255,255,255,.4)" : COLORS.gold }}>Publicar</div>
        {sent ? <div style={{ fontSize: 44, color: COLORS.pink, transform: `scale(${heart})` }}>♥</div> : null}
      </div>
      <div style={{ marginTop: 30, display: "flex", alignItems: "center", gap: 18, padding: "16px 32px", borderRadius: 24, background: `${COLORS.violet}33`, border: `2px solid ${COLORS.violet}`, transform: `translateY(${(1 - link) * 40}px)`, opacity: link, fontFamily: FONTS.display, fontWeight: 800, fontSize: 40, color: COLORS.white }}>
        <svg width="46" height="46" viewBox="0 0 24 24"><path d="M3 11 L21 3 L14 21 L11 13 Z" stroke={COLORS.gold} strokeWidth="2" fill="none" strokeLinejoin="round" /><path d="M11 13 L21 3" stroke={COLORS.gold} strokeWidth="2" /></svg>
        que eu te mando o link no direct
      </div>
    </AbsoluteFill>
  );
};
