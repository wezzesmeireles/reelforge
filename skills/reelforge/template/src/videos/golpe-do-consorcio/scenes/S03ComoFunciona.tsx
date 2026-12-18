import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { ease } from "../../../animations/motion";
import { GraphicBackdrop, Particles } from "../../../components/Backgrounds";
import { CalendarFlip, ContractDoc, PixTransfer } from "../../../components/BRoll";
import { CharacterShot } from "../../../components/CharacterShot";
import { AlertPulse, Stamp } from "../../../components/Overlays";
import { EXPR, HAND } from "../../../components/Victim";
import { COLORS } from "../../../config/brand";
import { FONTS } from "../../../config/fonts";
import { cueFrame, sceneFrames } from "../timeline";

const ID = "s03-como-funciona";

/**
 * Cena 03 — Como funciona. A pessoa paga o Pix da "entrada" e comemora;
 * no "Mas" a imagem esfria, o calendário corre e ela fica aflita; ao
 * "descobrir" leva as mãos à cabeça; o contrato revela a regra real.
 */
export const S03ComoFunciona: React.FC = () => {
  const frame = useCurrentFrame();
  const { duration } = sceneFrames(ID);
  const paga = cueFrame(ID, "paga");
  const acesso = cueFrame(ID, "acesso");
  const mas = cueFrame(ID, "mas");
  const descobre = cueFrame(ID, "descobre");
  const cota = cueFrame(ID, "cota");
  const semGarantia = cueFrame(ID, "sem");

  const reality = ease(frame, [mas - 2, mas + 10], [0, 1]);
  const pixOut = ease(frame, [mas - 4, mas + 8], [0, 1]);
  const calOut = ease(frame, [cota - 6, cota + 6], [0, 1]);
  const charOut = ease(frame, [cota - 10, cota + 4], [0, 1]);
  const exp = ease(frame, [acesso - 4, acesso + 8], [0, 1]) * (1 - pixOut);

  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ filter: `saturate(${1 - reality * 0.55}) hue-rotate(${reality * -12}deg)` }}>
        <GraphicBackdrop accent={reality > 0.5 ? COLORS.red : COLORS.gold} />
      </AbsoluteFill>
      <Particles count={12} color={reality > 0.5 ? "#ff9a95" : COLORS.goldLight} />

      {/* a personagem vive a história embaixo */}
      <AbsoluteFill style={{ transform: `translateY(${charOut * 900}px)`, filter: `saturate(${1 - reality * 0.35})` }}>
        <CharacterShot
          faceY={1130}
          width={720}
          duration={duration}
          zoomFrom={1}
          zoomTo={1.04}
          expr={[
            { at: 0, v: EXPR.happy },
            { at: acesso, v: EXPR.excited },
            { at: mas, v: EXPR.worried },
            { at: descobre, v: EXPR.shocked },
          ]}
          left={[
            { at: 0, v: HAND.lRest },
            { at: acesso, v: HAND.lUp },
            { at: mas + 4, v: HAND.lChin },
            { at: descobre, v: HAND.lHead },
          ]}
          right={[
            { at: 0, v: HAND.rPhoneClose },
            { at: paga + 6, v: HAND.rPhone },
            { at: acesso, v: HAND.rUp },
            { at: mas + 4, v: HAND.rPhoneClose },
            { at: descobre, v: HAND.rPhone },
          ]}
          screen={[
            { at: 0, v: "chat" },
            { at: paga, v: "pix" },
            { at: mas, v: "wait" },
          ]}
          tremble={[
            { at: 0, v: 0 },
            { at: mas + 6, v: 0.5 },
            { at: descobre, v: 1 },
          ]}
        />
      </AbsoluteFill>

      {/* 1. Pix da entrada */}
      <AbsoluteFill style={{ alignItems: "center", top: 300, opacity: 1 - pixOut, transform: `translateX(${-pixOut * 600}px) rotate(${-pixOut * 6}deg) scale(0.92)`, transformOrigin: "50% 0%" }}>
        <PixTransfer at={2} amount={4850} />
      </AbsoluteFill>

      {/* expectativa */}
      <AbsoluteFill style={{ alignItems: "center", top: 790, opacity: exp, transform: `scale(${0.9 + exp * 0.1})` }}>
        <div style={{ fontFamily: FONTS.display, fontWeight: 900, fontSize: 52, color: COLORS.goldLight, textAlign: "center", textShadow: "0 0 30px rgba(230,207,160,.5)" }}>
          “Acesso imediato ao crédito!”
        </div>
      </AbsoluteFill>

      {/* 2. realidade: espera no calendário */}
      {frame >= mas - 2 ? (
        <AbsoluteFill style={{ alignItems: "center", top: 260, opacity: 1 - calOut, transform: `translateY(${-calOut * 300}px) scale(${1 - calOut * 0.2})` }}>
          <div style={{ transform: "scale(1.15)", transformOrigin: "50% 0%", marginBottom: 70 }}>
            <CalendarFlip at={mas} until={cota} />
          </div>
          <div style={{ fontFamily: FONTS.display, fontWeight: 800, fontSize: 46, color: COLORS.offWhite, opacity: ease(frame, [mas + 10, mas + 22], [0, 1]) }}>
            Aguardando contemplação…
          </div>
        </AbsoluteFill>
      ) : null}

      {/* 3. o contrato de verdade */}
      {frame >= cota - 8 ? (
        <AbsoluteFill style={{ alignItems: "center", top: 250 }}>
          <ContractDoc at={cota - 6} highlightAt={semGarantia - 4} style={{ transform: `scale(${interpolate(frame, [cota, cota + 120], [0.92, 0.98], { extrapolateRight: "clamp" })})` }} />
        </AbsoluteFill>
      ) : null}
      <Stamp at={semGarantia} text="SEM GARANTIA DE PRAZO" color={COLORS.red} x={540} y={1180} rotate={-6} size={56} />

      <AlertPulse at={mas} duration={20} />
    </AbsoluteFill>
  );
};
