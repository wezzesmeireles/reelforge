import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../../animations/motion";
import { GraphicBackdrop, Particles } from "../../../components/Backgrounds";
import { MedicalCert, OnlineRequest } from "../../../components/Infographics";
import { EXPR, HAND } from "../../../components/Victim";
import { JoaoReaction } from "../Joao";
import { cueFrame, sceneFrames } from "../timeline";

const ID = "s05-como-pedir";

/** Cena 05 — Como pedir: pedido online (Meu INSS) e o atestado com CID, data de início e tempo de afastamento. */
export const S05ComoPedir: React.FC = () => {
  const frame = useCurrentFrame();
  const tenha = cueFrame(ID, "tenha");
  const { duration } = sceneFrames(ID);
  const out = ease(frame, [tenha - 6, tenha + 6], [0, 1]);
  return (
    <AbsoluteFill>
      <GraphicBackdrop />
      <Particles count={16} />
      <JoaoReaction
        duration={duration}
        phone
        expr={[{ at: 0, v: EXPR.curious }, { at: tenha, v: EXPR.thinking }, { at: cueFrame(ID, "afastamento"), v: EXPR.determined }]}
        left={[{ at: 0, v: HAND.lRest }, { at: tenha, v: HAND.lChin }, { at: cueFrame(ID, "afastamento"), v: HAND.lChest }]}
        right={[{ at: 0, v: HAND.rPhoneClose }, { at: tenha, v: HAND.rPhone }]}
        screen={[{ at: 0, v: "chat" }, { at: tenha, v: "shield" }]}
      />
      <AbsoluteFill style={{ alignItems: "center", top: 250, opacity: 1 - out, transform: `translateX(${out * 700}px) rotate(${out * 6}deg)` }}>
        <div style={{ transform: "scale(0.92)", transformOrigin: "50% 0%" }}><OnlineRequest at={2} label="Meu INSS" /></div>
      </AbsoluteFill>
      {frame >= tenha - 8 ? (
        <AbsoluteFill style={{ alignItems: "center", top: 280 }}>
          <MedicalCert
            at={tenha - 4}
            checks={[
              { at: cueFrame(ID, "cid"), label: "CID", value: "Código da doença" },
              { at: cueFrame(ID, "data"), label: "Data de início", value: "Quando começou a incapacidade" },
              { at: cueFrame(ID, "tempo"), label: "Tempo de afastamento", value: "Quantos dias de repouso" },
            ]}
          />
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};
