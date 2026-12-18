/**
 * B-roll em motion graphics. Todas as interfaces são FICTÍCIAS e genéricas
 * (sem marcas reais de aplicativos, bancos ou administradoras).
 */
import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { ease, enter, SPRINGS } from "../animations/motion";
import { COLORS } from "../config/brand";
import { FONTS } from "../config/fonts";

/* ---------------------------------------------------------------- Chat */
export type ChatMsg = { at: number; text: React.ReactNode; from: "them" | "me"; time: string };

export const PhoneChat: React.FC<{ messages: ChatMsg[]; contact: string; style?: React.CSSProperties }> = ({ messages, contact, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const visible = messages.filter((m) => frame >= m.at - 14);
  const next = messages.find((m) => frame < m.at && frame >= m.at - 14 && m.from === "them");
  return (
    <div style={{ width: 640, height: 1180, borderRadius: 70, background: "#0A0A0A", padding: 18, boxShadow: "0 60px 140px rgba(0,0,0,.7), 0 0 0 3px #2a2a2a inset", ...style }}>
      <div style={{ width: "100%", height: "100%", borderRadius: 54, overflow: "hidden", background: "#E9E4DC", position: "relative" }}>
        <div style={{ height: 160, background: "#1F6E5A", display: "flex", alignItems: "flex-end", padding: "0 30px 22px", gap: 18 }}>
          <div style={{ width: 76, height: 76, borderRadius: "50%", background: "linear-gradient(135deg,#F3C969,#C5A572)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONTS.display, fontWeight: 900, fontSize: 34, color: "#1F6E5A" }}>R$</div>
          <div>
            <div style={{ fontFamily: FONTS.body, fontWeight: 800, fontSize: 32, color: "#fff" }}>{contact}</div>
            <div style={{ fontFamily: FONTS.body, fontWeight: 600, fontSize: 22, color: "#CFEDE3" }}>{next ? "digitando…" : "online"}</div>
          </div>
        </div>
        <div style={{ position: "absolute", top: 180, left: 22, right: 22, display: "flex", flexDirection: "column", gap: 18 }}>
          {visible.map((m, i) => {
            const p = spring({ frame: frame - m.at, fps, config: SPRINGS.bouncy });
            if (frame < m.at) return null;
            const me = m.from === "me";
            return (
              <div
                key={i}
                style={{
                  alignSelf: me ? "flex-end" : "flex-start",
                  maxWidth: "84%",
                  background: me ? COLORS.chatGreen : "#fff",
                  borderRadius: 26,
                  borderTopLeftRadius: me ? 26 : 6,
                  borderTopRightRadius: me ? 6 : 26,
                  padding: "18px 24px 12px",
                  fontFamily: FONTS.body,
                  fontWeight: 600,
                  fontSize: 33,
                  lineHeight: 1.28,
                  color: "#1b1b1b",
                  boxShadow: "0 4px 10px rgba(0,0,0,.12)",
                  transform: `scale(${p}) translateY(${(1 - p) * 30}px)`,
                  transformOrigin: me ? "right top" : "left top",
                  opacity: Math.min(1, p * 1.3),
                }}
              >
                {m.text}
                <div style={{ fontSize: 20, color: "#7b7b7b", textAlign: "right", marginTop: 6 }}>{m.time}{me ? " ✓✓" : ""}</div>
              </div>
            );
          })}
          {next ? (
            <div style={{ alignSelf: "flex-start", background: "#fff", borderRadius: 26, padding: "20px 26px", display: "flex", gap: 10 }}>
              {[0, 1, 2].map((d) => (
                <div key={d} style={{ width: 14, height: 14, borderRadius: "50%", background: "#9a9a9a", transform: `translateY(${Math.sin(frame / 3 + d) * 5}px)` }} />
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};

/* ---------------------------------------------------------------- Pix */
export const PixTransfer: React.FC<{ at: number; amount: number; style?: React.CSSProperties }> = ({ at, amount, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = enter(frame, fps, at, SPRINGS.snappy);
  const prog = ease(frame, [at + 8, at + 38], [0, 1]);
  const done = frame >= at + 38;
  const value = Math.round(amount * ease(frame, [at + 6, at + 34], [0, 1]));
  const check = enter(frame, fps, at + 38, SPRINGS.bouncy);
  return (
    <div style={{ width: 800, borderRadius: 40, background: "linear-gradient(160deg,#FFFFFF,#EEF2F8)", padding: "44px 48px", boxShadow: "0 50px 120px rgba(0,0,0,.55)", transform: `translateY(${(1 - p) * 300}px) scale(${0.9 + p * 0.1})`, opacity: p, ...style }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ fontFamily: FONTS.display, fontWeight: 800, fontSize: 38, color: COLORS.navy }}>Transferência via Pix</div>
        <div style={{ fontFamily: FONTS.body, fontWeight: 700, fontSize: 24, color: "#6b7280" }}>Hoje, 14:32</div>
      </div>
      <div style={{ fontFamily: FONTS.body, fontWeight: 700, fontSize: 28, color: "#6b7280", marginTop: 26 }}>Valor da “entrada”</div>
      <div style={{ fontFamily: FONTS.display, fontWeight: 900, fontSize: 104, color: COLORS.navy, letterSpacing: -2 }}>
        R$ {value.toLocaleString("pt-BR")},00
      </div>
      <div style={{ fontFamily: FONTS.body, fontWeight: 600, fontSize: 28, color: "#374151", marginTop: 6 }}>Para: Intermediadora de Crédito (fictícia)</div>
      <div style={{ height: 14, borderRadius: 8, background: "#E5E7EB", marginTop: 32, overflow: "hidden" }}>
        <div style={{ width: `${prog * 100}%`, height: "100%", background: `linear-gradient(90deg, ${COLORS.green}, #4ADE80)` }} />
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 24, height: 60 }}>
        {done ? (
          <>
            <div style={{ width: 56, height: 56, borderRadius: "50%", background: COLORS.green, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${check})` }}>
              <svg width="34" height="34" viewBox="0 0 24 24"><path d="M5 12.5 L10 17 L19 7" stroke="#fff" strokeWidth="3.2" fill="none" strokeLinecap="round" /></svg>
            </div>
            <div style={{ fontFamily: FONTS.display, fontWeight: 800, fontSize: 38, color: COLORS.green }}>Pagamento enviado</div>
          </>
        ) : (
          <div style={{ fontFamily: FONTS.body, fontWeight: 700, fontSize: 32, color: "#6b7280" }}>Processando…</div>
        )}
      </div>
    </div>
  );
};

/* ---------------------------------------------------------------- Calendário */
const MONTHS = ["JAN", "FEV", "MAR", "ABR", "MAI", "JUN", "JUL", "AGO", "SET", "OUT", "NOV", "DEZ"];
export const CalendarFlip: React.FC<{ at: number; until: number; style?: React.CSSProperties }> = ({ at, until, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = enter(frame, fps, at, SPRINGS.snappy);
  const prog = ease(frame, [at + 4, until], [0, 1], (x) => x * x);
  const idx = Math.min(MONTHS.length - 1, Math.floor(prog * MONTHS.length));
  const local = (prog * MONTHS.length) % 1;
  const flip = interpolate(local, [0, 0.4], [-90, 0], { extrapolateRight: "clamp" });
  return (
    <div style={{ width: 420, transform: `scale(${p}) rotate(${(1 - p) * -10}deg)`, opacity: p, ...style }}>
      <div style={{ borderRadius: 34, overflow: "hidden", boxShadow: "0 40px 100px rgba(0,0,0,.6)", background: "#fff", perspective: 800 }}>
        <div style={{ background: COLORS.red, padding: "18px 0", textAlign: "center", fontFamily: FONTS.display, fontWeight: 900, fontSize: 52, color: "#fff", letterSpacing: 6, transform: `rotateX(${flip}deg)`, transformOrigin: "top" }}>{MONTHS[idx]}</div>
        <div style={{ padding: "16px 0 24px", textAlign: "center" }}>
          <div style={{ fontFamily: FONTS.display, fontWeight: 900, fontSize: 150, color: COLORS.navy, lineHeight: 1 }}>{String(1 + ((idx * 7 + Math.floor(local * 28)) % 28)).padStart(2, "0")}</div>
          <div style={{ fontFamily: FONTS.body, fontWeight: 800, fontSize: 30, color: "#6b7280", marginTop: 8 }}>{idx + 1}º mês de espera</div>
        </div>
      </div>
    </div>
  );
};

/* ---------------------------------------------------------------- Contrato */
export const ContractDoc: React.FC<{ at: number; highlightAt: number; style?: React.CSSProperties; title?: string; clause?: string }> = ({
  at, highlightAt, style, title = "CONTRATO DE ADESÃO", clause = "A contemplação ocorrerá por sorteio ou lance, conforme as regras do grupo.",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = enter(frame, fps, at, SPRINGS.smooth);
  const hl = ease(frame, [highlightAt, highlightAt + 14], [0, 1]);
  return (
    <div
      style={{
        width: 720,
        background: "linear-gradient(180deg,#FBF8F1,#F1EBDD)",
        borderRadius: 14,
        padding: "56px 56px 64px",
        boxShadow: "0 50px 120px rgba(0,0,0,.6)",
        transform: `translateY(${(1 - p) * 500}px) rotate(${(1 - p) * 8 - 2}deg)`,
        opacity: p,
        ...style,
      }}
    >
      <div style={{ fontFamily: FONTS.display, fontWeight: 900, fontSize: 40, color: COLORS.navy, letterSpacing: 2, textAlign: "center" }}>{title}</div>
      <div style={{ fontFamily: FONTS.body, fontWeight: 700, fontSize: 24, color: COLORS.goldDark, textAlign: "center", marginTop: 8 }}>COTA DE GRUPO DE CONSÓRCIO</div>
      {Array.from({ length: 4 }).map((_, i) => {
        const w = ease(frame, [at + 6 + i * 3, at + 20 + i * 3], [0, 1]);
        return <div key={i} style={{ height: 14, borderRadius: 7, background: "#CFC6B4", marginTop: i === 0 ? 40 : 18, width: `${(70 + ((i * 17) % 30)) * w}%` }} />;
      })}
      <div style={{ position: "relative", marginTop: 34, fontFamily: FONTS.body, fontWeight: 700, fontSize: 34, lineHeight: 1.35, color: "#2b2b2b" }}>
        <div style={{ position: "absolute", inset: "-6px -12px", background: "rgba(197,165,114,.55)", transform: `scaleX(${hl})`, transformOrigin: "left", borderRadius: 6 }} />
        <span style={{ position: "relative" }}>
          <b>Cláusula 7ª –</b> {clause}
        </span>
      </div>
      {Array.from({ length: 3 }).map((_, i) => {
        const w = ease(frame, [at + 14 + i * 3, at + 28 + i * 3], [0, 1]);
        return <div key={i} style={{ height: 14, borderRadius: 7, background: "#CFC6B4", marginTop: 18, width: `${(60 + ((i * 23) % 35)) * w}%` }} />;
      })}
      <div style={{ marginTop: 50, display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
        <div style={{ width: 260, borderTop: "3px solid #2b2b2b", fontFamily: FONTS.body, fontSize: 20, paddingTop: 8, color: "#555" }}>Consorciado</div>
        <div style={{ width: 260, borderTop: "3px solid #2b2b2b", fontFamily: FONTS.body, fontSize: 20, paddingTop: 8, color: "#555" }}>Administradora</div>
      </div>
    </div>
  );
};

/* ---------------------------------------------------------------- Checklist */
export type CheckItem = { at: number; label: string; detail: string; icon: React.ReactNode };

export const Checklist: React.FC<{ items: CheckItem[]; at: number; style?: React.CSSProperties }> = ({ items, at, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = enter(frame, fps, at, SPRINGS.smooth);
  return (
    <div style={{ width: 900, borderRadius: 40, background: "linear-gradient(160deg, rgba(28,46,82,.97), rgba(11,20,38,.97))", border: `2px solid ${COLORS.gold}66`, padding: "44px 46px", boxShadow: "0 50px 120px rgba(0,0,0,.55)", transform: `translateY(${(1 - p) * 200}px)`, opacity: p, ...style }}>
      <div style={{ fontFamily: FONTS.body, fontWeight: 800, fontSize: 28, letterSpacing: 4, color: COLORS.gold }}>O QUE GUARDAR</div>
      <div style={{ fontFamily: FONTS.display, fontWeight: 900, fontSize: 60, color: COLORS.white, marginTop: 6 }}>Suas provas</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 22, marginTop: 30 }}>
        {items.map((it, i) => {
          const q = enter(frame, fps, it.at, SPRINGS.bouncy);
          const on = frame >= it.at;
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 24, padding: "20px 24px", borderRadius: 22, background: on ? "rgba(197,165,114,.12)" : "rgba(255,255,255,.04)", border: `2px solid ${on ? COLORS.gold : "rgba(255,255,255,.08)"}` }}>
              <div style={{ width: 64, height: 64, borderRadius: 16, display: "flex", alignItems: "center", justifyContent: "center", background: on ? COLORS.gold : "rgba(255,255,255,.08)", transform: `scale(${on ? 0.85 + q * 0.15 : 0.85})` }}>
                {on ? (
                  <svg width="40" height="40" viewBox="0 0 24 24"><path d="M5 12.5 L10 17 L19 7" stroke={COLORS.navy} strokeWidth="3.4" fill="none" strokeLinecap="round" strokeDasharray="30" strokeDashoffset={30 * (1 - q)} /></svg>
                ) : null}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: FONTS.display, fontWeight: 800, fontSize: 44, color: on ? COLORS.white : "rgba(255,255,255,.45)" }}>{it.label}</div>
                <div style={{ fontFamily: FONTS.body, fontWeight: 600, fontSize: 26, color: on ? COLORS.offWhite : "rgba(255,255,255,.3)", opacity: 0.85 }}>{it.detail}</div>
              </div>
              <div style={{ opacity: on ? 1 : 0.3 }}>{it.icon}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ---------------------------------------------------------------- Ícones simples */
export const Icon: React.FC<{ name: "receipt" | "doc" | "ad" | "chat" | "share"; color?: string; size?: number }> = ({ name, color = COLORS.gold, size = 48 }) => {
  const s = { stroke: color, strokeWidth: 1.8, fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24">
      {name === "receipt" && (<><path {...s} d="M6 3 H18 V21 L15 19 L12 21 L9 19 L6 21 Z" /><path {...s} d="M9 8 H15 M9 12 H15 M9 16 H13" /></>)}
      {name === "doc" && (<><path {...s} d="M7 3 H14 L18 7 V21 H7 Z" /><path {...s} d="M14 3 V7 H18 M10 12 H15 M10 16 H15" /></>)}
      {name === "ad" && (<><rect {...s} x="3" y="5" width="18" height="14" rx="2" /><path {...s} d="M7 15 L9.5 9 L12 15 M8 13 H11 M14 9 V15 H16 Q18 15 18 12 Q18 9 16 9 Z" /></>)}
      {name === "chat" && (<><path {...s} d="M4 5 H20 V16 H10 L6 20 V16 H4 Z" /><path {...s} d="M8 9 H16 M8 12 H13" /></>)}
      {name === "share" && (<><circle {...s} cx="18" cy="5" r="2.5" /><circle {...s} cx="6" cy="12" r="2.5" /><circle {...s} cx="18" cy="19" r="2.5" /><path {...s} d="M8.3 10.8 L15.7 6.2 M8.3 13.2 L15.7 17.8" /></>)}
    </svg>
  );
};
