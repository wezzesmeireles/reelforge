import React from "react";
import { AbsoluteFill, random, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS } from "../config/brand";

/** Escritório desenhado em camadas (parede de madeira, estante, luz de janela, bokeh), desfocado para profundidade de campo. */
export const OfficeBackdrop: React.FC<{ parallax?: number; blur?: number; tint?: string }> = ({ parallax = 1, blur = 9, tint }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const drift = t * 6 * parallax;
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, #0E1A30 0%, ${COLORS.navy} 55%, #070D19 100%)`, overflow: "hidden" }}>
      <AbsoluteFill style={{ filter: `blur(${blur}px)`, transform: `scale(1.08) translateX(${-drift}px)` }}>
        {/* painéis de madeira */}
        {Array.from({ length: 9 }).map((_, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: i * 140 - 60,
              top: 0,
              width: 132,
              height: 1250,
              background: `linear-gradient(180deg, #5B3A22 0%, #46301F 45%, #2A1D14 100%)`,
              opacity: 0.55,
              boxShadow: "inset -6px 0 12px rgba(0,0,0,.35)",
            }}
          />
        ))}
        {/* estante com livros */}
        <div style={{ position: "absolute", left: 640, top: 300, width: 520, height: 760, background: "#1A140F", opacity: 0.9, boxShadow: "0 0 80px rgba(0,0,0,.6)" }}>
          {[0, 1, 2].map((row) => (
            <div key={row} style={{ position: "absolute", left: 20, top: 40 + row * 240, width: 480, height: 200, display: "flex", alignItems: "flex-end", gap: 6 }}>
              {Array.from({ length: 16 }).map((_, b) => {
                const h = 120 + random(`book-${row}-${b}`) * 70;
                const hue = [COLORS.goldDark, "#6B1E1E", "#1E3B5B", "#2B2B2B", "#4A3A28"][Math.floor(random(`c-${row}-${b}`) * 5)];
                return <div key={b} style={{ width: 22, height: h, background: hue, opacity: 0.85, borderTop: `3px solid ${COLORS.gold}55` }} />;
              })}
              <div style={{ position: "absolute", bottom: -12, left: -20, width: 520, height: 14, background: "#3A281A" }} />
            </div>
          ))}
        </div>
        {/* planta (referência à foto) */}
        <div style={{ position: "absolute", left: 40, top: 120, width: 260, height: 420, borderRadius: "50%", background: "radial-gradient(circle at 50% 40%, #3D6B2F 0%, #1F3A19 60%, transparent 72%)", opacity: 0.7 }} />
        {/* mesa */}
        <div style={{ position: "absolute", left: -100, top: 1250, width: 1400, height: 700, background: "linear-gradient(180deg, #2C2118 0%, #120D09 100%)" }} />
      </AbsoluteFill>
      {/* luz volumétrica de janela */}
      <AbsoluteFill
        style={{
          background: "linear-gradient(115deg, transparent 20%, rgba(230,207,160,.10) 32%, transparent 44%, rgba(230,207,160,.07) 55%, transparent 64%)",
          transform: `translateX(${Math.sin(t * 0.4) * 30}px)`,
          mixBlendMode: "screen",
        }}
      />
      {/* bokeh dourado */}
      {Array.from({ length: 14 }).map((_, i) => {
        const x = random(`bx-${i}`) * 1080;
        const y = 200 + random(`by-${i}`) * 1100;
        const r = 30 + random(`br-${i}`) * 70;
        const p = random(`bp-${i}`);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x - r + Math.sin(t * 0.3 + p * 6) * 20 - drift * (0.5 + p),
              top: y - r,
              width: r * 2,
              height: r * 2,
              borderRadius: "50%",
              background: `radial-gradient(circle, rgba(230,207,160,${0.18 + p * 0.12}) 0%, rgba(230,207,160,0) 70%)`,
            }}
          />
        );
      })}
      {tint ? <AbsoluteFill style={{ background: tint }} /> : null}
    </AbsoluteFill>
  );
};

/** Fundo escuro de motion graphics com grade sutil e gradiente cinematográfico. */
export const GraphicBackdrop: React.FC<{ accent?: string }> = ({ accent = COLORS.gold }) => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(120% 70% at 50% 35%, ${COLORS.navyLight} 0%, ${COLORS.navy} 55%, #050A14 100%)`, overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          backgroundImage: `linear-gradient(${accent}12 1px, transparent 1px), linear-gradient(90deg, ${accent}12 1px, transparent 1px)`,
          backgroundSize: "90px 90px",
          transform: `perspective(900px) rotateX(58deg) translateY(${(t * 40) % 90}px) scale(2.2)`,
          transformOrigin: "50% 100%",
          top: 900,
          opacity: 0.6,
        }}
      />
      <AbsoluteFill style={{ background: `radial-gradient(60% 40% at 50% 30%, ${accent}22 0%, transparent 70%)` }} />
    </AbsoluteFill>
  );
};

/** Partículas douradas discretas, com parallax. */
export const Particles: React.FC<{ count?: number; color?: string }> = ({ count = 26, color = COLORS.goldLight }) => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: count }).map((_, i) => {
        const depth = 0.3 + random(`pd-${i}`) * 0.7;
        const x = (random(`px-${i}`) * 1180 + Math.sin(t * 0.5 + i) * 30 * depth) % 1180;
        const y = 1920 - ((random(`py-${i}`) * 2100 + t * 40 * depth) % 2100);
        const s = 2 + depth * 5;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x - 50,
              top: y,
              width: s,
              height: s,
              borderRadius: "50%",
              background: color,
              opacity: 0.15 + depth * 0.45,
              filter: `blur(${(1 - depth) * 3}px)`,
              boxShadow: `0 0 ${s * 3}px ${color}`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/** Acabamento: vinheta, grão de filme animado e leve correção de cor. */
export const FilmFinish: React.FC<{ vignette?: number }> = ({ vignette = 0.55 }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{ background: `radial-gradient(85% 60% at 50% 45%, transparent 45%, rgba(0,0,0,${vignette}) 100%)` }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(5,10,20,.55) 0%, transparent 14%, transparent 80%, rgba(5,10,20,.6) 100%)" }} />
      <svg width="1080" height="1920" style={{ position: "absolute", opacity: 0.07, mixBlendMode: "overlay" }}>
        <filter id="grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={frame % 12} />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="1080" height="1920" filter="url(#grain)" />
      </svg>
    </AbsoluteFill>
  );
};

/** Sala de estar à noite, em flat design: janela com cidade, luminária, sofá, quadro e planta. */
export const HomeBackdrop: React.FC<{ mood?: "night" | "alert" | "calm"; blur?: number; drift?: number }> = ({ mood = "night", blur = 3, drift = 1 }) => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const dx = -t * 4 * drift;
  const wall = mood === "alert" ? "#2A1020" : mood === "calm" ? "#16264A" : "#131F3A";
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${wall} 0%, ${COLORS.navy} 70%)`, overflow: "hidden" }}>
      <AbsoluteFill style={{ filter: `blur(${blur}px)`, transform: `translateX(${dx}px) scale(1.06)` }}>
        {/* janela */}
        <div style={{ position: "absolute", left: 620, top: 260, width: 380, height: 520, borderRadius: 18, background: "linear-gradient(180deg,#0A1630,#1B2F5C)", border: "14px solid #2B3A5C", overflow: "hidden" }}>
          <div style={{ position: "absolute", right: 60, top: 50, width: 70, height: 70, borderRadius: "50%", background: "#F3E3B5", boxShadow: "0 0 60px #F3E3B5" }} />
          {Array.from({ length: 9 }).map((_, i) => {
            const h = 120 + random(`bld-${i}`) * 220;
            return (
              <div key={i} style={{ position: "absolute", bottom: 0, left: i * 44 - 10, width: 40, height: h, background: "#0E1B36" }}>
                {Array.from({ length: Math.floor(h / 34) }).map((__, j) => (
                  <div key={j} style={{ position: "absolute", left: 8 + (j % 2) * 16, top: 12 + j * 30, width: 8, height: 10, background: random(`w-${i}-${j}`) > 0.45 ? "#E6CFA0" : "transparent", opacity: 0.8 }} />
                ))}
              </div>
            );
          })}
          <div style={{ position: "absolute", left: "50%", top: 0, bottom: 0, width: 10, background: "#2B3A5C" }} />
          <div style={{ position: "absolute", top: "48%", left: 0, right: 0, height: 10, background: "#2B3A5C" }} />
        </div>
        {/* quadro */}
        <div style={{ position: "absolute", left: 110, top: 330, width: 260, height: 190, background: "#C5A572", padding: 12 }}>
          <div style={{ width: "100%", height: "100%", background: "linear-gradient(160deg,#3D6B8F,#1F3A5C 60%,#C5A572)" }} />
        </div>
        {/* luminária com cone de luz */}
        <div style={{ position: "absolute", left: 40, top: 640, width: 12, height: 700, background: "#1A1A1A" }} />
        <div style={{ position: "absolute", left: -20, top: 590, width: 130, height: 80, borderRadius: "40px 40px 8px 8px", background: "#E6CFA0" }} />
        <div style={{ position: "absolute", left: -160, top: 660, width: 420, height: 900, background: "linear-gradient(180deg, rgba(230,207,160,.28), transparent 75%)", clipPath: "polygon(38% 0, 62% 0, 100% 100%, 0 100%)", opacity: mood === "alert" ? 0.4 : 1 }} />
        {/* planta */}
        <div style={{ position: "absolute", left: 880, top: 900, width: 200, height: 320 }}>
          {[0, 1, 2, 3, 4].map((k) => (
            <div key={k} style={{ position: "absolute", left: 60 + (k - 2) * 26, top: 40 + Math.abs(k - 2) * 30, width: 60, height: 180, borderRadius: "50% 50% 50% 50% / 80% 80% 20% 20%", background: "#2F6B45", transform: `rotate(${(k - 2) * 18 + Math.sin(t + k) * 2}deg)`, transformOrigin: "50% 100%" }} />
          ))}
          <div style={{ position: "absolute", left: 50, top: 210, width: 110, height: 110, borderRadius: "10px 10px 40px 40px", background: "#C5A572" }} />
        </div>
        {/* sofá */}
        <div style={{ position: "absolute", left: 60, top: 1080, width: 960, height: 260, borderRadius: 60, background: "#3B2F5C" }} />
        <div style={{ position: "absolute", left: 20, top: 1200, width: 1040, height: 220, borderRadius: 50, background: "#4A3B72" }} />
        <div style={{ position: "absolute", left: 0, top: 1420, width: 1080, height: 600, background: "#0A1222" }} />
      </AbsoluteFill>
      {mood === "alert" ? <AbsoluteFill style={{ background: "radial-gradient(70% 50% at 50% 50%, transparent, rgba(229,57,53,.25))" }} /> : null}
    </AbsoluteFill>
  );
};

/** Local de trabalho (galpão/obra) em flat design: vigas, prateleiras, caixas, cone e placa de segurança. */
export const WorkplaceBackdrop: React.FC<{ mood?: "normal" | "alert"; blur?: number }> = ({ mood = "normal", blur = 3 }) => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const dx = -t * 5;
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #1A2740 0%, #101B30 60%, #0A1222 100%)", overflow: "hidden" }}>
      <AbsoluteFill style={{ filter: `blur(${blur}px)`, transform: `translateX(${dx}px) scale(1.06)` }}>
        {/* janelas altas do galpão com luz */}
        {[0, 1, 2, 3].map((i) => (
          <div key={i} style={{ position: "absolute", left: 40 + i * 270, top: 120, width: 200, height: 300, background: "linear-gradient(180deg, rgba(230,207,160,.35), rgba(230,207,160,.08))", border: "10px solid #24324F" }} />
        ))}
        {/* treliça do teto */}
        <div style={{ position: "absolute", left: -100, top: 60, width: 1400, height: 24, background: "#2B3A5C" }} />
        {Array.from({ length: 12 }).map((_, i) => (
          <div key={i} style={{ position: "absolute", left: i * 110 - 60, top: 60, width: 10, height: 130, background: "#2B3A5C", transform: `rotate(${i % 2 ? 35 : -35}deg)`, transformOrigin: "top" }} />
        ))}
        {/* prateleiras com caixas */}
        {[0, 1].map((side) => (
          <div key={side} style={{ position: "absolute", left: side ? 760 : -40, top: 520, width: 360, height: 760 }}>
            {[0, 1, 2].map((row) => (
              <div key={row} style={{ position: "absolute", left: 0, top: row * 240, width: 360, height: 220 }}>
                <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 14, background: "#E0A526" }} />
                {[0, 1, 2].map((b) => (
                  <div key={b} style={{ position: "absolute", bottom: 14, left: 14 + b * 112, width: 96, height: 80 + ((row + b + side) % 3) * 30, background: "#B98A55", border: "4px solid #9A6F40" }}>
                    <div style={{ position: "absolute", top: 10, left: 0, right: 0, height: 8, background: "#9A6F40" }} />
                  </div>
                ))}
              </div>
            ))}
            <div style={{ position: "absolute", left: 0, top: 0, width: 14, height: 740, background: "#3A4D73" }} />
            <div style={{ position: "absolute", right: 0, top: 0, width: 14, height: 740, background: "#3A4D73" }} />
          </div>
        ))}
        {/* placa de segurança */}
        <div style={{ position: "absolute", left: 430, top: 470, width: 220, height: 150, borderRadius: 10, background: "#F2C94C", border: "6px solid #1A1A1A", display: "flex", alignItems: "center", justifyContent: "center", gap: 10 }}>
          <svg width="70" height="70" viewBox="0 0 24 24"><path d="M12 2 L23 21 H1 Z" fill="#1A1A1A" /><rect x="11" y="8" width="2" height="7" fill="#F2C94C" /><rect x="11" y="16.5" width="2" height="2" fill="#F2C94C" /></svg>
          <div style={{ fontFamily: "sans-serif", fontWeight: 900, fontSize: 26, color: "#1A1A1A", lineHeight: 1 }}>USE<br />EPI</div>
        </div>
        {/* piso com faixas de segurança */}
        <div style={{ position: "absolute", left: -100, top: 1300, width: 1400, height: 700, background: "#0D1526" }} />
        <div style={{ position: "absolute", left: -100, top: 1300, width: 1400, height: 30, background: "repeating-linear-gradient(45deg, #F2C94C 0 40px, #1A1A1A 40px 80px)" }} />
        {/* cone */}
        <div style={{ position: "absolute", left: 120, top: 1150, width: 0, height: 0, borderLeft: "55px solid transparent", borderRight: "55px solid transparent", borderBottom: "160px solid #F07A2B" }} />
        <div style={{ position: "absolute", left: 140, top: 1210, width: 70, height: 18, background: "#fff" }} />
      </AbsoluteFill>
      {mood === "alert" ? <AbsoluteFill style={{ background: "radial-gradient(70% 50% at 50% 50%, transparent, rgba(229,57,53,.28))" }} /> : null}
    </AbsoluteFill>
  );
};
