import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { GraphicBackdrop, Particles } from "../../../components/Backgrounds";
import { PhoneChat } from "../../../components/BRoll";
import { Stamp } from "../../../components/Overlays";
import { COLORS } from "../../../config/brand";
import { FONTS } from "../../../config/fonts";
import { cueFrame, sceneFrames } from "../timeline";

const ID = "s02-promessa";

/** Cena 02 — A promessa: conversa fictícia, anúncios simulados e carimbos. */
export const S02Promessa: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { duration } = sceneFrames(ID);
  const promessa = cueFrame(ID, "promessa");
  const credito = cueFrame(ID, "credito");
  const contemplacao = cueFrame(ID, "contemplacao");
  const dinheiro = cueFrame(ID, "dinheiro");
  const enterP = spring({ frame, fps, config: { damping: 18, stiffness: 110 } });
  const tilt = interpolate(frame, [0, duration], [8, -6]);
  const b = (t: string) => <b style={{ color: "#127A4F" }}>{t}</b>;
  return (
    <AbsoluteFill>
      <GraphicBackdrop accent={COLORS.gold} />
      <Particles count={14} />
      {/* anúncios simulados ao fundo (parallax) */}
      {[
        { x: 90, y: 300, r: -12, t: "SEM CONSULTA", d: 0.6 },
        { x: 760, y: 420, r: 10, t: "LIBERAÇÃO RÁPIDA", d: 0.9 },
        { x: 120, y: 1080, r: 8, t: "APROVAÇÃO EM 24H", d: 0.4 },
      ].map((a, i) => {
        const p = spring({ frame: frame - 6 - i * 6, fps, config: { damping: 20 } });
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: a.x - frame * a.d,
              top: a.y,
              transform: `rotate(${a.r}deg) scale(${p})`,
              padding: "18px 26px",
              borderRadius: 16,
              background: "rgba(255,255,255,.06)",
              border: "2px dashed rgba(230,207,160,.35)",
              color: "rgba(230,207,160,.55)",
              fontFamily: FONTS.display,
              fontWeight: 900,
              fontSize: 40,
              filter: "blur(2.5px)",
            }}
          >
            {a.t}
          </div>
        );
      })}
      <AbsoluteFill style={{ alignItems: "center", top: 250 }}>
        <div style={{ transform: `translateY(${(1 - enterP) * 900}px) perspective(1600px) rotateY(${tilt}deg) rotateX(4deg) scale(0.86)`, transformOrigin: "50% 0%" }}>
          <PhoneChat
            contact="Consultor Crédito Já (fictício)"
            messages={[
              { at: promessa - 6, from: "them", time: "09:12", text: <>Olá! Tenho uma ótima notícia pra você 😃</> },
              { at: credito - 2, from: "them", time: "09:12", text: <>Seu {b("CRÉDITO de R$ 80 mil")} foi {b("APROVADO")} ✅</> },
              { at: contemplacao - 2, from: "them", time: "09:13", text: <>{b("Contemplação GARANTIDA")} em até 7 dias!</> },
              { at: dinheiro + 4, from: "them", time: "09:13", text: <>Só falta pagar a entrada hoje pra liberar o dinheiro 💸</> },
              { at: dinheiro + 26, from: "me", time: "09:14", text: <>Sério?! Vou fazer o Pix agora!</> },
            ]}
          />
        </div>
      </AbsoluteFill>
      <Stamp at={cueFrame(ID, "aprovado")} text="CRÉDITO APROVADO" x={540} y={1010} rotate={-7} size={62} />
      <Stamp at={cueFrame(ID, "garantida")} text="CONTEMPLAÇÃO GARANTIDA" x={540} y={1160} rotate={4} size={54} />
    </AbsoluteFill>
  );
};
