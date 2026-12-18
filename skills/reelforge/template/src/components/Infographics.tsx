/**
 * Infográficos animados reutilizáveis (nasceram no exemplo do INSS; adapte textos e props para qualquer tema).
 * Todos recebem frames relativos à cena (`at`, etc.).
 */
import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { ease, enter, SPRINGS } from "../animations/motion";
import { COLORS } from "../config/brand";
import { FONTS } from "../config/fonts";

const card: React.CSSProperties = {
  background: "linear-gradient(160deg, rgba(28,46,82,.97), rgba(11,20,38,.97))",
  border: `2px solid ${COLORS.gold}55`,
  borderRadius: 36,
  boxShadow: "0 50px 120px rgba(0,0,0,.55)",
};

/* ---------------------------------------------------------------- Troca de nome */
export const NameSwap: React.FC<{ at: number; swapAt: number; oldName: string; newName: string; caption?: string }> = ({ at, swapAt, oldName, newName, caption }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = enter(frame, fps, at, SPRINGS.snappy);
  const strike = ease(frame, [swapAt - 6, swapAt + 6], [0, 1]);
  const typed = Math.floor(ease(frame, [swapAt + 2, swapAt + 2 + newName.length * 0.9], [0, newName.length]));
  const cursor = frame % 16 < 8 && typed < newName.length;
  return (
    <div style={{ ...card, width: 920, padding: "44px 48px", transform: `translateY(${(1 - p) * 200}px) scale(${0.9 + p * 0.1})`, opacity: p }}>
      <div style={{ fontFamily: FONTS.body, fontWeight: 800, fontSize: 28, letterSpacing: 4, color: COLORS.gold }}>NOME ANTIGO</div>
      <div style={{ position: "relative", display: "inline-block", fontFamily: FONTS.display, fontWeight: 900, fontSize: 76, color: interpolate(strike, [0, 1], [255, 140]) > 200 ? COLORS.white : "rgba(255,255,255,.5)", marginTop: 6 }}>
        {oldName}
        <div style={{ position: "absolute", left: -8, right: -8, top: "54%", height: 9, borderRadius: 5, background: COLORS.red, transform: `scaleX(${strike})`, transformOrigin: "left" }} />
      </div>
      <div style={{ height: 2, background: `${COLORS.gold}44`, margin: "30px 0" }} />
      <div style={{ fontFamily: FONTS.body, fontWeight: 800, fontSize: 28, letterSpacing: 4, color: COLORS.green, opacity: strike }}>NOME OFICIAL HOJE</div>
      <div style={{ fontFamily: FONTS.display, fontWeight: 900, fontSize: 62, lineHeight: 1.1, color: COLORS.goldLight, minHeight: 140, marginTop: 6 }}>
        {newName.slice(0, typed)}
        <span style={{ opacity: cursor ? 1 : 0, color: COLORS.gold }}>|</span>
      </div>
      {caption ? <div style={{ fontFamily: FONTS.body, fontWeight: 700, fontSize: 24, color: COLORS.gold, marginTop: 10, opacity: strike }}>{caption}</div> : null}
    </div>
  );
};

/* ---------------------------------------------------------------- 15 dias */
export const DayCounter: React.FC<{ at: number; until: number; days?: number; label?: string; source?: string }> = ({ at, until, days = 15, label = "+ de 15 dias seguidos", source }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = enter(frame, fps, at, SPRINGS.snappy);
  const filled = ease(frame, [at + 6, until], [0, days + 1]);
  const extra = spring({ frame: frame - until, fps, config: SPRINGS.bouncy });
  return (
    <div style={{ ...card, width: 920, padding: "40px 44px", transform: `translateY(${(1 - p) * 200}px)`, opacity: p }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <div style={{ fontFamily: FONTS.display, fontWeight: 900, fontSize: 52, color: COLORS.white }}>Afastamento</div>
        <div style={{ fontFamily: FONTS.display, fontWeight: 900, fontSize: 64, color: COLORS.gold }}>{Math.min(days + 1, Math.floor(filled))} dias</div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(8, 1fr)", gap: 12, marginTop: 28 }}>
        {Array.from({ length: days + 1 }).map((_, i) => {
          const on = filled > i;
          const isExtra = i === days;
          const s = on ? spring({ frame: frame - Math.round(at + 6 + ((until - at - 6) * i) / (days + 1)), fps, config: SPRINGS.bouncy }) : 0;
          return (
            <div
              key={i}
              style={{
                height: 86,
                borderRadius: 16,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: FONTS.display,
                fontWeight: 800,
                fontSize: 32,
                color: on ? COLORS.navy : "rgba(255,255,255,.35)",
                background: on ? (isExtra ? COLORS.green : COLORS.gold) : "rgba(255,255,255,.06)",
                border: isExtra ? `3px dashed ${on ? COLORS.green : "rgba(255,255,255,.25)"}` : "none",
                transform: `scale(${on ? 0.85 + s * 0.15 : 0.9})`,
                boxShadow: on && isExtra ? "0 0 40px rgba(47,191,113,.6)" : "none",
              }}
            >
              {i + 1}
            </div>
          );
        })}
      </div>
      <div style={{ marginTop: 26, fontFamily: FONTS.display, fontWeight: 900, fontSize: 46, color: COLORS.green, transform: `scale(${0.8 + extra * 0.2})`, opacity: extra, transformOrigin: "left" }}>{label}</div>
      {source ? <div style={{ fontFamily: FONTS.body, fontWeight: 700, fontSize: 24, color: COLORS.gold, marginTop: 8, opacity: extra }}>{source}</div> : null}
    </div>
  );
};

/* ---------------------------------------------------------------- Requisitos */
export const Requirements: React.FC<{ at: number; contribAt: number; contribUntil: number; exceptionAt: number; source?: string }> = ({ at, contribAt, contribUntil, exceptionAt, source }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = enter(frame, fps, at, SPRINGS.snappy);
  const count = Math.floor(ease(frame, [contribAt, contribUntil], [0, 12]));
  const ex = spring({ frame: frame - exceptionAt, fps, config: SPRINGS.smooth });
  const req = (label: string, ok: boolean, k: number, extra?: React.ReactNode) => {
    const q = spring({ frame: frame - at - k * 6, fps, config: SPRINGS.bouncy });
    return (
      <div style={{ display: "flex", alignItems: "center", gap: 22, padding: "22px 26px", borderRadius: 24, background: ok ? "rgba(197,165,114,.12)" : "rgba(255,255,255,.05)", border: `2px solid ${ok ? COLORS.gold : "rgba(255,255,255,.1)"}`, transform: `translateX(${(1 - q) * 120}px)`, opacity: q }}>
        <div style={{ width: 62, height: 62, borderRadius: 16, background: ok ? COLORS.gold : "rgba(255,255,255,.1)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          {ok ? <svg width="38" height="38" viewBox="0 0 24 24"><path d="M5 12.5 L10 17 L19 7" stroke={COLORS.navy} strokeWidth="3.4" fill="none" strokeLinecap="round" /></svg> : null}
        </div>
        <div style={{ flex: 1, fontFamily: FONTS.display, fontWeight: 800, fontSize: 42, color: COLORS.white }}>{label}</div>
        {extra}
      </div>
    );
  };
  return (
    <div style={{ width: 920, transform: `translateY(${(1 - p) * 200}px) scale(${1 - ex * 0.06})`, transformOrigin: "50% 0%", opacity: p }}>
      <div style={{ ...card, padding: "36px 40px", display: "flex", flexDirection: "column", gap: 18 }}>
        <div style={{ fontFamily: FONTS.body, fontWeight: 800, fontSize: 28, letterSpacing: 4, color: COLORS.gold }}>EM REGRA, É PRECISO</div>
        {req("Ser segurado do INSS", frame >= at + 10, 0)}
        {req("Carência", count >= 12, 1, (
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 18px)", gap: 6 }}>
              {Array.from({ length: 12 }).map((_, i) => (
                <div key={i} style={{ width: 18, height: 18, borderRadius: "50%", background: i < count ? COLORS.gold : "rgba(255,255,255,.12)", boxShadow: i < count ? "0 0 10px rgba(197,165,114,.6)" : "none" }} />
              ))}
            </div>
            <div style={{ fontFamily: FONTS.display, fontWeight: 900, fontSize: 44, color: COLORS.gold, width: 70, textAlign: "right" }}>{count}</div>
          </div>
        ))}
        <div style={{ fontFamily: FONTS.body, fontWeight: 700, fontSize: 26, color: COLORS.offWhite, opacity: 0.8 }}>12 contribuições mensais</div>
      </div>
      <div style={{ ...card, marginTop: 22, padding: "30px 40px", border: `2px solid ${COLORS.green}`, transform: `translateY(${(1 - ex) * 80}px)`, opacity: ex }}>
        <div style={{ fontFamily: FONTS.body, fontWeight: 800, fontSize: 28, letterSpacing: 4, color: COLORS.green }}>SEM CARÊNCIA</div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 14 }}>
          {["Acidente de qualquer natureza", "Doença profissional ou do trabalho", "Doenças graves da lista oficial"].map((t, i) => {
            const q = spring({ frame: frame - exceptionAt - 6 - i * 7, fps, config: SPRINGS.bouncy });
            return (
              <div key={t} style={{ padding: "12px 20px", borderRadius: 999, background: "rgba(47,191,113,.14)", border: `2px solid ${COLORS.green}88`, fontFamily: FONTS.body, fontWeight: 800, fontSize: 28, color: COLORS.white, transform: `scale(${q})` }}>{t}</div>
            );
          })}
        </div>
        {source ? <div style={{ fontFamily: FONTS.body, fontWeight: 700, fontSize: 22, color: COLORS.gold, marginTop: 14 }}>{source}</div> : null}
      </div>
    </div>
  );
};

/* ---------------------------------------------------------------- Quem paga */
export const PayTimeline: React.FC<{ at: number; companyAt: number; inssAt: number; source?: string }> = ({ at, companyAt, inssAt, source }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = enter(frame, fps, at, SPRINGS.snappy);
  const a = ease(frame, [companyAt, companyAt + 30], [0, 1]);
  const b = ease(frame, [inssAt, inssAt + 30], [0, 1]);
  const pinA = spring({ frame: frame - companyAt - 20, fps, config: SPRINGS.bouncy });
  const pinB = spring({ frame: frame - inssAt - 20, fps, config: SPRINGS.bouncy });
  const coins = (start: number, color: string, x0: number, x1: number) =>
    Array.from({ length: 5 }).map((_, i) => {
      const f = frame - start - i * 7;
      if (f < 0 || f > 40) return null;
      const t = f / 40;
      return (
        <div key={i} style={{ position: "absolute", left: x0 + (x1 - x0) * (i / 4), top: 330 - t * 120, width: 34, height: 34, borderRadius: "50%", background: color, opacity: 1 - t, fontFamily: FONTS.display, fontWeight: 900, fontSize: 20, color: COLORS.navy, display: "flex", alignItems: "center", justifyContent: "center" }}>
          $
        </div>
      );
    });
  return (
    <div style={{ ...card, width: 920, height: 560, padding: "38px 44px", position: "relative", transform: `translateY(${(1 - p) * 200}px)`, opacity: p }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <svg width="58" height="58" viewBox="0 0 24 24" fill="none" stroke={COLORS.gold} strokeWidth={1.8}><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="9" cy="11" r="2.5" /><path d="M5.5 17 Q9 13.5 12.5 17 M14 9 H19 M14 13 H18" /></svg>
        <div style={{ fontFamily: FONTS.display, fontWeight: 900, fontSize: 46, color: COLORS.white }}>Carteira assinada</div>
      </div>
      <div style={{ position: "absolute", left: 44, right: 44, top: 250, height: 70, borderRadius: 35, background: "rgba(255,255,255,.07)", overflow: "hidden", display: "flex" }}>
        <div style={{ width: `${46 * a}%`, background: `linear-gradient(90deg, ${COLORS.goldDark}, ${COLORS.gold})` }} />
        <div style={{ width: `${54 * b}%`, background: `linear-gradient(90deg, #1F9A5B, ${COLORS.green})` }} />
      </div>
      <div style={{ position: "absolute", left: 44, top: 330, width: "40%", fontFamily: FONTS.body, fontWeight: 800, fontSize: 26, color: COLORS.offWhite, opacity: a }}>dias 1 a 15</div>
      <div style={{ position: "absolute", left: "52%", top: 330, fontFamily: FONTS.body, fontWeight: 800, fontSize: 26, color: COLORS.offWhite, opacity: b }}>a partir do 16º dia</div>
      <div style={{ position: "absolute", left: 60, top: 140, transform: `scale(${pinA})`, transformOrigin: "left bottom", padding: "14px 26px", borderRadius: 18, background: COLORS.gold, fontFamily: FONTS.display, fontWeight: 900, fontSize: 40, color: COLORS.navy }}>EMPRESA PAGA</div>
      <div style={{ position: "absolute", right: 60, top: 140, transform: `scale(${pinB})`, transformOrigin: "right bottom", padding: "14px 26px", borderRadius: 18, background: COLORS.green, fontFamily: FONTS.display, fontWeight: 900, fontSize: 40, color: COLORS.navy }}>INSS PAGA</div>
      {coins(companyAt + 10, COLORS.gold, 120, 360)}
      {coins(inssAt + 10, COLORS.green, 520, 780)}
      {source ? <div style={{ position: "absolute", left: 44, bottom: 34, fontFamily: FONTS.body, fontWeight: 700, fontSize: 24, color: COLORS.gold, opacity: b }}>{source}</div> : null}
    </div>
  );
};

/* ---------------------------------------------------------------- Atestado médico */
export const MedicalCert: React.FC<{ at: number; checks: { at: number; label: string; value: string }[] }> = ({ at, checks }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = enter(frame, fps, at, SPRINGS.smooth);
  return (
    <div style={{ width: 760, background: "linear-gradient(180deg,#FFFFFF,#F1F4F8)", borderRadius: 18, padding: "44px 48px 48px", boxShadow: "0 50px 120px rgba(0,0,0,.6)", transform: `translateY(${(1 - p) * 500}px) rotate(${(1 - p) * 6 - 1.5}deg)`, opacity: p }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
        <div style={{ width: 64, height: 64, borderRadius: 16, background: "#E8F4EE", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <svg width="40" height="40" viewBox="0 0 24 24"><path d="M10 3 H14 V10 H21 V14 H14 V21 H10 V14 H3 V10 H10 Z" fill={COLORS.green} /></svg>
        </div>
        <div>
          <div style={{ fontFamily: FONTS.display, fontWeight: 900, fontSize: 42, color: COLORS.navy }}>ATESTADO MÉDICO</div>
          <div style={{ fontFamily: FONTS.body, fontWeight: 700, fontSize: 22, color: "#6b7280" }}>ou laudo médico</div>
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 16, marginTop: 30 }}>
        {checks.map((c, i) => {
          const on = frame >= c.at;
          const q = spring({ frame: frame - c.at, fps, config: SPRINGS.bouncy });
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 18, padding: "16px 20px", borderRadius: 16, background: on ? "rgba(47,191,113,.1)" : "#EEF1F5", border: `2px solid ${on ? COLORS.green : "transparent"}` }}>
              <div style={{ width: 46, height: 46, borderRadius: 12, background: on ? COLORS.green : "#D5DBE3", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${on ? 0.8 + q * 0.2 : 0.8})` }}>
                {on ? <svg width="28" height="28" viewBox="0 0 24 24"><path d="M5 12.5 L10 17 L19 7" stroke="#fff" strokeWidth="3.4" fill="none" strokeLinecap="round" /></svg> : null}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: FONTS.display, fontWeight: 800, fontSize: 34, color: COLORS.navy }}>{c.label}</div>
                <div style={{ fontFamily: FONTS.body, fontWeight: 600, fontSize: 24, color: "#6b7280", opacity: on ? 1 : 0.5 }}>{c.value}</div>
              </div>
            </div>
          );
        })}
      </div>
      <div style={{ marginTop: 30, display: "flex", justifyContent: "flex-end" }}>
        <div style={{ width: 280, borderTop: "3px solid #2b2b2b", fontFamily: FONTS.body, fontSize: 20, paddingTop: 8, color: "#555", textAlign: "center" }}>Assinatura e CRM</div>
      </div>
    </div>
  );
};

/* ---------------------------------------------------------------- Pedido online (genérico) */
export const OnlineRequest: React.FC<{ at: number; label: string }> = ({ at, label }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = enter(frame, fps, at, SPRINGS.snappy);
  const steps = ["Entrar com sua conta", "Pedir o benefício", "Enviar documentos"];
  return (
    <div style={{ width: 560, height: 760, borderRadius: 64, background: "#0A0A0A", padding: 16, boxShadow: "0 60px 140px rgba(0,0,0,.7)", transform: `translateY(${(1 - p) * 700}px) rotate(${(1 - p) * -8}deg)` }}>
      <div style={{ width: "100%", height: "100%", borderRadius: 50, background: "#F4F6FA", overflow: "hidden" }}>
        <div style={{ height: 170, background: `linear-gradient(135deg, ${COLORS.navyLight}, ${COLORS.navy})`, padding: "52px 32px 0" }}>
          <div style={{ fontFamily: FONTS.body, fontWeight: 700, fontSize: 22, color: COLORS.goldLight }}>Aplicativo ou site</div>
          <div style={{ fontFamily: FONTS.display, fontWeight: 900, fontSize: 46, color: "#fff" }}>{label}</div>
        </div>
        <div style={{ padding: "30px 26px", display: "flex", flexDirection: "column", gap: 18 }}>
          {steps.map((s, i) => {
            const q = spring({ frame: frame - at - 10 - i * 8, fps, config: SPRINGS.bouncy });
            return (
              <div key={s} style={{ display: "flex", alignItems: "center", gap: 16, padding: "20px 22px", borderRadius: 20, background: "#fff", boxShadow: "0 6px 16px rgba(0,0,0,.08)", transform: `scale(${q})`, opacity: q }}>
                <div style={{ width: 48, height: 48, borderRadius: "50%", background: COLORS.gold, color: COLORS.navy, fontFamily: FONTS.display, fontWeight: 900, fontSize: 26, display: "flex", alignItems: "center", justifyContent: "center" }}>{i + 1}</div>
                <div style={{ fontFamily: FONTS.body, fontWeight: 800, fontSize: 28, color: COLORS.navy }}>{s}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* ---------------------------------------------------------------- Caminhos após negativa */
export const PathChoice: React.FC<{ at: number; options: { at: number; title: string; sub: string }[] }> = ({ at, options }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = enter(frame, fps, at, SPRINGS.snappy);
  return (
    <div style={{ width: 920, display: "flex", gap: 24, opacity: p }}>
      {options.map((o, i) => {
        const q = spring({ frame: frame - o.at, fps, config: SPRINGS.bouncy });
        return (
          <div key={i} style={{ ...card, flex: 1, padding: "30px 28px", border: `2px solid ${COLORS.gold}`, transform: `translateY(${(1 - q) * 160}px) scale(${0.85 + q * 0.15})`, opacity: q }}>
            <svg width="54" height="54" viewBox="0 0 24 24" fill="none" stroke={COLORS.gold} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              {i === 0 ? <path d="M4 12 H18 M13 6 L19 12 L13 18" /> : <><path d="M12 3 V21 M7 21 H17 M4 7 H20" /><path d="M4 7 L1.5 13 H6.5 Z M20 7 L17.5 13 H22.5 Z" /></>}
            </svg>
            <div style={{ fontFamily: FONTS.display, fontWeight: 900, fontSize: 44, color: COLORS.white, marginTop: 12, lineHeight: 1.05 }}>{o.title}</div>
            <div style={{ fontFamily: FONTS.body, fontWeight: 700, fontSize: 26, color: COLORS.offWhite, marginTop: 10, opacity: 0.85 }}>{o.sub}</div>
          </div>
        );
      })}
    </div>
  );
};
