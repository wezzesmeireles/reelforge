/**
 * Personagem da história (quem vive a situação do vídeo), em ilustração flat.
 * Rig: braços com cinemática inversa (2 ossos), expressões numéricas
 * interpoladas por molas, piscadas, respiração, celular com tela dinâmica.
 * Narração é em off: a personagem atua, não fala.
 */
import React from "react";
import { random, useCurrentFrame, useVideoConfig } from "remotion";
import { Key, springKeys, springKeysObj, stepKeys } from "../animations/keyframes";

export type Expr = { curve: number; open: number; round: number; brow: number; browAngle: number; eye: number; blush: number; sweat: number; tilt: number };
export type Pt = { x: number; y: number };
export type Screen = "off" | "chat" | "alert" | "pix" | "wait" | "shield" | "share";

export const EXPR = {
  neutral: { curve: 0.25, open: 0, round: 0, brow: 0, browAngle: 0, eye: 1, blush: 0, sweat: 0, tilt: 0 },
  curious: { curve: 0.35, open: 0.1, round: 0, brow: 0.5, browAngle: 0, eye: 1.1, blush: 0.1, sweat: 0, tilt: 5 },
  happy: { curve: 0.9, open: 0.35, round: 0, brow: 0.35, browAngle: 0, eye: 0.85, blush: 0.6, sweat: 0, tilt: -4 },
  excited: { curve: 1, open: 0.85, round: 0, brow: 0.8, browAngle: 0, eye: 1.1, blush: 0.9, sweat: 0, tilt: -6 },
  worried: { curve: -0.45, open: 0.08, round: 0, brow: 0.35, browAngle: 1, eye: 1, blush: 0, sweat: 1, tilt: 4 },
  shocked: { curve: 0, open: 1, round: 1, brow: 1, browAngle: 0.4, eye: 1.4, blush: 0, sweat: 0.6, tilt: 0 },
  sad: { curve: -0.85, open: 0, round: 0, brow: -0.1, browAngle: 0.9, eye: 0.7, blush: 0, sweat: 0, tilt: 7 },
  thinking: { curve: -0.05, open: 0, round: 0, brow: 0.3, browAngle: -0.3, eye: 0.9, blush: 0, sweat: 0, tilt: 6 },
  determined: { curve: 0.35, open: 0, round: 0, brow: -0.05, browAngle: -0.6, eye: 1, blush: 0, sweat: 0, tilt: -2 },
  relieved: { curve: 0.7, open: 0.15, round: 0, brow: 0.2, browAngle: 0.2, eye: 0.8, blush: 0.4, sweat: 0, tilt: -3 },
  sick: { curve: -0.35, open: 0.05, round: 0, brow: 0.05, browAngle: 0.7, eye: 0.55, blush: 0, sweat: 0.9, tilt: 8 },
} satisfies Record<string, Expr>;

export const HAND = {
  lRest: { x: 150, y: 660 },
  lChest: { x: 225, y: 470 },
  lChin: { x: 228, y: 302 },
  lMouth: { x: 240, y: 280 },
  lHead: { x: 150, y: 150 },
  lCheek: { x: 184, y: 262 },
  lUp: { x: 95, y: 215 },
  lCheer: { x: 120, y: 330 },
  rPhone: { x: 300, y: 470 },
  rPhoneClose: { x: 298, y: 400 },
  rShow: { x: 345, y: 430 },
  rUp: { x: 405, y: 215 },
  rRest: { x: 350, y: 660 },
} satisfies Record<string, Pt>;

/** Visuais disponíveis: "ana" (cabelo cacheado em coque, suéter) e "joao" (cabelo curto, barba, uniforme de trabalho). */
const LOOKS = {
  ana: { skin: "#C68B59", skinShade: "#A9703F", hair: "#2A1810", hairHi: "#4A2C1C", sweater: "#E2A33B", sweaterShade: "#C4862A", shirt: "#F4EDE1", mouth: "#5A1F18", blush: "#E86E6E", stripe: "" },
  joao: { skin: "#B97A4C", skinShade: "#965F36", hair: "#1E1510", hairHi: "#3A2A20", sweater: "#2F5E8E", sweaterShade: "#244A70", shirt: "#E8EEF5", mouth: "#5A1F18", blush: "#E07A6A", stripe: "#F2C94C" },
};
export type Look = keyof typeof LOOKS;
type Palette = (typeof LOOKS)[Look];

const SH_L = { x: 168, y: 408 };
const SH_R = { x: 332, y: 408 };
const L1 = 125;
const L2 = 118;

/** IK de 2 ossos: devolve o cotovelo, escolhendo a dobra "para fora" do corpo. */
const elbow = (s: Pt, h: Pt) => {
  const dx = h.x - s.x;
  const dy = h.y - s.y;
  const d = Math.min(L1 + L2 - 1, Math.max(Math.abs(L1 - L2) + 1, Math.hypot(dx, dy)));
  const a = Math.acos((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d));
  const th = Math.atan2(dy, dx);
  const e1 = { x: s.x + L1 * Math.cos(th + a), y: s.y + L1 * Math.sin(th + a) };
  const e2 = { x: s.x + L1 * Math.cos(th - a), y: s.y + L1 * Math.sin(th - a) };
  const out = (e: Pt) => Math.abs(e.x - 250) + e.y * 0.25;
  return out(e1) > out(e2) ? e1 : e2;
};

/** Mão a no máximo L1+L2 do ombro. */
const reach = (s: Pt, h: Pt): Pt => {
  const d = Math.hypot(h.x - s.x, h.y - s.y);
  const m = L1 + L2 - 2;
  return d <= m ? h : { x: s.x + ((h.x - s.x) * m) / d, y: s.y + ((h.y - s.y) * m) / d };
};

const PhoneScreen: React.FC<{ screen: Screen; frame: number }> = ({ screen, frame }) => {
  if (screen === "off") return <rect x={-31} y={-58} width={62} height={116} rx={8} fill="#111" />;
  const pulse = 0.5 + 0.5 * Math.sin(frame / 4);
  const bg = { chat: "#E9E4DC", alert: "#E53935", pix: "#FFFFFF", wait: "#0B1426", shield: "#0B1426", share: "#0B1426" }[screen];
  return (
    <g>
      <rect x={-31} y={-58} width={62} height={116} rx={8} fill={bg} />
      {screen === "chat" && (
        <>
          <rect x={-31} y={-58} width={62} height={18} rx={8} fill="#1F6E5A" />
          <rect x={-26} y={-34} width={40} height={14} rx={6} fill="#fff" />
          <rect x={-26} y={-14} width={48} height={18} rx={6} fill="#fff" />
          <rect x={-26} y={10} width={44} height={14} rx={6} fill="#fff" />
          <rect x={-8} y={30} width={34} height={12} rx={6} fill="#DCF8C6" />
        </>
      )}
      {screen === "alert" && (
        <>
          <path d="M 0 -26 L 24 16 H -24 Z" fill="#fff" opacity={0.6 + pulse * 0.4} />
          <rect x={-2.5} y={-12} width={5} height={16} fill="#E53935" />
          <circle cx={0} cy={10} r={3} fill="#E53935" />
        </>
      )}
      {screen === "pix" && (
        <>
          <circle cx={0} cy={-14} r={16} fill="#2FBF71" />
          <path d="M -7 -14 L -2 -9 L 8 -20" stroke="#fff" strokeWidth={3.5} fill="none" strokeLinecap="round" />
          <rect x={-22} y={10} width={44} height={7} rx={3} fill="#0B1426" />
          <rect x={-16} y={24} width={32} height={6} rx={3} fill="#9CA3AF" />
        </>
      )}
      {screen === "wait" && (
        <>
          <circle cx={0} cy={-4} r={18} stroke="#C5A572" strokeWidth={4} fill="none" />
          <path d={`M 0 -4 L ${Math.cos(frame / 6) * 12} ${-4 + Math.sin(frame / 6) * 12}`} stroke="#C5A572" strokeWidth={3} strokeLinecap="round" />
          <path d="M 0 -4 L 0 -14" stroke="#C5A572" strokeWidth={3} strokeLinecap="round" />
        </>
      )}
      {screen === "shield" && (
        <path d="M 0 -30 L 22 -20 V 0 Q 22 22 0 32 Q -22 22 -22 0 V -20 Z" fill="none" stroke="#C5A572" strokeWidth={4} />
      )}
      {screen === "share" && (
        <g stroke="#C5A572" strokeWidth={3.5} fill="none">
          <circle cx={12} cy={-20} r={6} />
          <circle cx={-12} cy={0} r={6} />
          <circle cx={12} cy={20} r={6} />
          <path d="M -6 -3 L 6 -16 M -6 3 L 6 16" />
        </g>
      )}
    </g>
  );
};

const Arm: React.FC<{ s: Pt; h: Pt; C: Palette }> = ({ s, h, C }) => {
  const e = elbow(s, h);
  return (
    <g strokeLinecap="round" strokeLinejoin="round" fill="none">
      <path d={`M ${s.x} ${s.y} L ${e.x} ${e.y} L ${h.x} ${h.y}`} stroke={C.sweaterShade} strokeWidth={52} />
      <path d={`M ${s.x} ${s.y} L ${e.x} ${e.y} L ${h.x} ${h.y}`} stroke={C.sweater} strokeWidth={44} />
      {/* punho */}
      <circle cx={h.x + (e.x - h.x) * 0.16} cy={h.y + (e.y - h.y) * 0.16} r={22} fill={C.shirt} />
    </g>
  );
};

export const Victim: React.FC<{
  expr: Key<Expr>[];
  left: Key<Pt>[];
  right: Key<Pt>[];
  screen?: Key<Screen>[];
  tremble?: Key<number>[];
  style?: React.CSSProperties;
  phoneGlow?: boolean;
  look?: Look;
  /** termômetro na boca (0–1) */
  thermometer?: Key<number>[];
  /** palidez/febre no rosto (0–1); acima de 0,5 aparecem estrelinhas de tontura */
  sick?: Key<number>[];
  /** capacete de obra */
  hardHat?: boolean;
  /** mão esquerda enfaixada (0–1) */
  bandage?: Key<number>[];
  /** mostra o celular na mão direita */
  phone?: boolean;
}> = ({ expr, left, right, screen = [{ at: 0, v: "chat" }], tremble = [{ at: 0, v: 0 }], style, phoneGlow = true, look = "ana", thermometer = [{ at: 0, v: 0 }], sick = [{ at: 0, v: 0 }], hardHat = false, bandage = [{ at: 0, v: 0 }], phone = true }) => {
  const C = LOOKS[look];
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const e = springKeysObj(frame, fps, expr);
  const lh = reach(SH_L, springKeysObj(frame, fps, left, { damping: 14, stiffness: 110, mass: 0.9 }));
  const rh = reach(SH_R, springKeysObj(frame, fps, right, { damping: 14, stiffness: 110, mass: 0.9 }));
  const scr = stepKeys(frame, screen);
  const tr = springKeys(frame, fps, tremble);
  const thermo = springKeys(frame, fps, thermometer);
  const sk = springKeys(frame, fps, sick);
  const band = springKeys(frame, fps, bandage);

  // piscadas determinísticas
  let blink = 0;
  for (let i = 0, at = 20; at < frame + 6; i++) {
    at += Math.round(fps * (2.2 + random(`vb-${i}`) * 2.4));
    const d = frame - at;
    if (d >= 0 && d <= 4) blink = [0.5, 1, 1, 0.6, 0.1][d];
  }
  const breathe = Math.sin(t * 2) * 3;
  const trembleX = tr * Math.sin(frame * 2.9) * 3;
  const headTilt = e.tilt + Math.sin(t * 1.1) * 1.5;
  const bun = Math.sin(t * 1.1 - 0.6) * 2.5;
  const eyeH = 12 * e.eye * (1 - blink * 0.92);
  const browY = 186 - e.brow * 12;
  const mouthW = 26 - e.round * 12;
  const mc = e.curve;
  const phoneAngle = -12 + (rh.y - 470) * 0.05;

  const mouth =
    e.round > 0.5 ? (
      <ellipse cx={250} cy={276} rx={12 + e.open * 4} ry={10 + e.open * 12} fill={C.mouth} />
    ) : (
      <g>
        <path
          d={`M ${250 - mouthW} ${270 - mc * 4} Q 250 ${270 + mc * 14} ${250 + mouthW} ${270 - mc * 4} Q 250 ${270 + mc * 14 + e.open * 30} ${250 - mouthW} ${270 - mc * 4} Z`}
          fill={C.mouth}
        />
        {e.open > 0.3 ? <path d={`M ${250 - mouthW * 0.7} ${272 + mc * 2} Q 250 ${276 + mc * 8} ${250 + mouthW * 0.7} ${272 + mc * 2}`} stroke="#fff" strokeWidth={5} fill="none" /> : null}
        <path d={`M ${250 - mouthW} ${270 - mc * 4} Q 250 ${270 + mc * 14} ${250 + mouthW} ${270 - mc * 4}`} stroke={C.mouth} strokeWidth={5} strokeLinecap="round" fill="none" />
      </g>
    );

  return (
    <svg viewBox="0 0 500 720" style={{ overflow: "visible", ...style }}>
      <defs>
        <radialGradient id="v-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={scr === "alert" ? "#FF5A52" : "#BFE9FF"} stopOpacity={0.28} />
          <stop offset="100%" stopColor="#BFE9FF" stopOpacity={0} />
        </radialGradient>
      </defs>
      <g transform={`translate(${trembleX} ${breathe * 0.3})`}>
        {/* cabelo de trás + coque */}
        {look === "ana" ? (
        <g transform={`translate(0 12) rotate(${headTilt} 250 300)`}>
          <g transform={`translate(${bun} 0)`}>
            {[0, 1, 2, 3, 4, 5, 6].map((k) => (
              <circle key={k} cx={250 + Math.cos((k / 7) * Math.PI * 2) * 30} cy={88 + Math.sin((k / 7) * Math.PI * 2) * 26} r={30} fill={C.hair} />
            ))}
            <circle cx={240} cy={80} r={10} fill={C.hairHi} opacity={0.6} />
          </g>
          {Array.from({ length: 16 }).map((_, k) => {
            const a = Math.PI + (k / 15) * Math.PI;
            return <circle key={k} cx={250 + Math.cos(a) * 86} cy={205 + Math.sin(a) * 88} r={30} fill={C.hair} />;
          })}
        </g>
        ) : null}

        {/* tronco */}
        <rect x={92} y={700} width={316} height={600} fill={C.sweater} />
        <rect x={92} y={700} width={62} height={600} fill={C.sweaterShade} opacity={0.6} />
        <path d="M 92 720 C 92 520 120 410 205 376 L 295 376 C 380 410 408 520 408 720 Z" fill={C.sweater} />
        <path d="M 92 720 C 92 560 108 470 150 430 C 140 520 150 620 160 720 Z" fill={C.sweaterShade} opacity={0.6} />
        <path d="M 212 376 L 250 430 L 288 376 Z" fill={C.shirt} />
        <rect x={228} y={286} width={44} height={96} rx={18} fill={C.skinShade} />
        {C.stripe ? (
          <>
            <rect x={92} y={560} width={316} height={22} fill={C.stripe} opacity={0.95} />
            <rect x={92} y={590} width={316} height={6} fill="#D9DEE6" opacity={0.9} />
            <rect x={300} y={440} width={70} height={56} rx={6} fill={C.sweaterShade} />
          </>
        ) : null}
        {/* textura de tricô */}
        {[0, 1, 2, 3, 4].map((k) => (
          <path key={k} d={`M ${150 + k * 50} 700 L ${150 + k * 50} 560`} stroke={C.sweaterShade} strokeWidth={4} opacity={0.35} />
        ))}

        {/* cabeça */}
        <g transform={`translate(0 12) rotate(${headTilt} 250 300)`}>
          <circle cx={174} cy={226} r={15} fill={C.skinShade} />
          <circle cx={326} cy={226} r={15} fill={C.skinShade} />
          {look === "ana" ? (
            <>
              <circle cx={172} cy={246} r={8} stroke="#D4AF37" strokeWidth={3} fill="none" />
              <circle cx={328} cy={246} r={8} stroke="#D4AF37" strokeWidth={3} fill="none" />
            </>
          ) : null}
          <ellipse cx={250} cy={222} rx={78} ry={86} fill={C.skin} />
          {look === "ana" ? (
            <>
              {/* franja / linha do cabelo */}
              <path d="M 172 210 C 168 150 205 118 250 118 C 298 118 334 150 328 210 C 316 176 290 158 262 160 C 246 176 214 184 172 210 Z" fill={C.hair} />
              {[0, 1, 2, 3].map((k) => (
                <path key={k} d={`M ${200 + k * 26} 150 q 10 -8 18 2`} stroke={C.hairHi} strokeWidth={4} fill="none" opacity={0.6} />
              ))}
            </>
          ) : (
            <>
              {/* cabelo curto com degradê */}
              <path d="M 174 214 C 170 150 206 124 250 124 C 296 124 332 150 326 214 C 322 188 314 176 300 170 C 270 160 230 160 200 170 C 186 176 178 190 174 214 Z" fill={C.hair} />
              <path d="M 174 214 C 172 196 174 184 180 176 L 182 232 Z" fill={C.hair} opacity={0.55} />
              <path d="M 326 214 C 328 196 326 184 320 176 L 318 232 Z" fill={C.hair} opacity={0.55} />
              {/* barba curta */}
              <path d="M 180 238 C 182 290 214 318 250 320 C 286 318 318 290 320 238 C 312 262 300 280 286 286 C 270 280 262 282 250 284 C 238 282 230 280 214 286 C 200 280 188 262 180 238 Z" fill={C.hair} opacity={0.82} />
              <path d="M 226 262 Q 250 252 274 262 Q 250 258 226 266 Z" fill={C.hair} opacity={0.9} />
            </>
          )}
          {/* sobrancelhas */}
          <path d={`M 204 ${browY + e.browAngle * 4} Q 220 ${browY - 8} 238 ${browY - e.browAngle * 8}`} stroke={C.hair} strokeWidth={7} strokeLinecap="round" fill="none" />
          <path d={`M 296 ${browY + e.browAngle * 4} Q 280 ${browY - 8} 262 ${browY - e.browAngle * 8}`} stroke={C.hair} strokeWidth={7} strokeLinecap="round" fill="none" />
          {/* olhos */}
          <ellipse cx={221} cy={222} rx={9} ry={Math.max(1.5, eyeH)} fill="#1B120D" />
          <ellipse cx={279} cy={222} rx={9} ry={Math.max(1.5, eyeH)} fill="#1B120D" />
          {eyeH > 5 ? (
            <>
              <circle cx={224} cy={217} r={3} fill="#fff" />
              <circle cx={282} cy={217} r={3} fill="#fff" />
            </>
          ) : null}
          {/* nariz */}
          <path d="M 246 236 Q 242 252 252 254" stroke={C.skinShade} strokeWidth={4} fill="none" strokeLinecap="round" />
          {/* bochechas */}
          <ellipse cx={200} cy={256} rx={16} ry={9} fill={C.blush} opacity={e.blush * 0.45} />
          <ellipse cx={300} cy={256} rx={16} ry={9} fill={C.blush} opacity={e.blush * 0.45} />
          {mouth}
          {/* gota de suor */}
          <path d={`M 330 ${168 + (frame % 40) * 0.4} q 9 14 0 20 q -9 -6 0 -20 Z`} fill="#9ED8FF" opacity={e.sweat} />
          {hardHat ? (
            <g>
              <path d="M 166 196 C 166 118 208 94 250 94 C 292 94 334 118 334 196 Z" fill="#F2C94C" />
              <path d="M 250 94 C 262 94 270 140 270 196 L 230 196 C 230 140 238 94 250 94 Z" fill="#E0B43A" />
              <rect x={150} y={188} width={200} height={20} rx={10} fill="#E0B43A" />
              <path d="M 190 130 Q 210 112 236 106" stroke="#FFF3C4" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.7} />
            </g>
          ) : null}
          {sk > 0.45
            ? [0, 1, 2].map((k) => {
                const a = frame / 7 + (k * Math.PI * 2) / 3;
                return (
                  <path
                    key={k}
                    d="M 0 -12 L 3.5 -3.5 L 12 0 L 3.5 3.5 L 0 12 L -3.5 3.5 L -12 0 L -3.5 -3.5 Z"
                    fill="#F2C94C"
                    opacity={(sk - 0.45) * 1.8}
                    transform={`translate(${250 + Math.cos(a) * 110} ${112 + Math.sin(a) * 26})`}
                  />
                );
              })
            : null}
          {/* febre/palidez */}
          <ellipse cx={250} cy={222} rx={78} ry={86} fill="#9BC48A" opacity={sk * 0.28} style={{ mixBlendMode: "multiply" }} />
          <ellipse cx={250} cy={200} rx={50} ry={22} fill="#FF7B6B" opacity={sk * 0.25} />
          {/* termômetro */}
          {thermo > 0.01 ? (
            <g transform={`translate(${262 + (1 - thermo) * 30} 276) rotate(${18 + (1 - thermo) * 40})`} opacity={thermo}>
              <rect x={0} y={-5} width={92} height={10} rx={5} fill="#F4F7FB" stroke="#B9C2CF" strokeWidth={2} />
              <rect x={8} y={-2} width={40 + Math.sin(frame / 8) * 6} height={4} rx={2} fill="#E53935" />
              <circle cx={6} cy={0} r={7} fill="#E53935" />
            </g>
          ) : null}
          {/* luz do celular no rosto */}
          {phone && phoneGlow && scr !== "off" ? <ellipse cx={262} cy={262} rx={90} ry={70} fill="url(#v-glow)" style={{ mixBlendMode: "screen" }} /> : null}
        </g>

        {/* braços (IK) */}
        <Arm s={SH_L} h={lh} C={C} />
        <circle cx={lh.x} cy={lh.y} r={25} fill={C.skin} />
        {band > 0.01 ? (
          <g opacity={band}>
            <circle cx={lh.x} cy={lh.y} r={28} fill="#F4F7FB" />
            <path d={`M ${lh.x - 26} ${lh.y - 8} L ${lh.x + 26} ${lh.y - 14} M ${lh.x - 27} ${lh.y + 6} L ${lh.x + 27} ${lh.y} M ${lh.x - 22} ${lh.y + 18} L ${lh.x + 22} ${lh.y + 13}`} stroke="#D5DBE3" strokeWidth={3} />
            <rect x={lh.x - 6} y={lh.y - 22} width={12} height={12} rx={2} fill="#E53935" />
            <rect x={lh.x - 2} y={lh.y - 26} width={4} height={20} rx={1} fill="#E53935" />
          </g>
        ) : null}
        <Arm s={SH_R} h={rh} C={C} />
        {phone ? (
          <g transform={`translate(${rh.x - 4} ${rh.y - 46}) rotate(${phoneAngle})`}>
            <rect x={-37} y={-66} width={74} height={132} rx={14} fill="#16181D" />
            <PhoneScreen screen={scr} frame={frame} />
          </g>
        ) : null}
        <circle cx={rh.x} cy={rh.y} r={25} fill={C.skin} />
        {phone ? <path d={`M ${rh.x - 22} ${rh.y - 8} q -6 -18 4 -30`} stroke={C.skin} strokeWidth={14} strokeLinecap="round" fill="none" /> : null}
      </g>
    </svg>
  );
};
