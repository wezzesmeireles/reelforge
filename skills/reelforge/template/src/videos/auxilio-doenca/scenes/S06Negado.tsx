import React from "react";
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { ease } from "../../../animations/motion";
import { HomeBackdrop, Particles } from "../../../components/Backgrounds";
import { Icon } from "../../../components/BRoll";
import { CharacterShot } from "../../../components/CharacterShot";
import { PathChoice } from "../../../components/Infographics";
import { EndCard, Stamp } from "../../../components/Overlays";
import { EXPR, HAND } from "../../../components/Victim";
import { COLORS } from "../../../config/brand";
import { FONTS } from "../../../config/fonts";
import { cueFrame, scene, sceneFrames, sec } from "../timeline";

const ID = "s06-negado";

/**
 * Cena 06 — Pedido negado e encerramento. João recebe o "NEGADO", vê os dois
 * caminhos (recurso no INSS ou Justiça), fica decidido, compartilha; cartão final.
 */
export const S06Negado: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = scene(ID);
  const { duration } = sceneFrames(ID);
  const negado = cueFrame(ID, "negado");
  const recorrer = cueFrame(ID, "recorrer");
  const justica = cueFrame(ID, "justica");
  const cada = cueFrame(ID, "cada");
  const compartilhe = cueFrame(ID, "compartilhe");
  const endAt = sec(s.voiceEnd - s.start) + 4;
  const share = spring({ frame: frame - compartilhe, fps, config: { damping: 14 } });
  const stampOut = ease(frame, [recorrer - 6, recorrer + 6], [0, 1]);
  return (
    <AbsoluteFill>
      <HomeBackdrop mood="calm" />
      <Particles count={18} />
      <CharacterShot
        look="joao"
        faceY={1070}
        width={840}
        duration={duration}
        zoomFrom={1}
        zoomTo={1.06}
        expr={[
          { at: 0, v: EXPR.worried },
          { at: negado, v: EXPR.sad },
          { at: recorrer, v: EXPR.curious },
          { at: cada, v: EXPR.determined },
          { at: compartilhe, v: EXPR.happy },
        ]}
        left={[
          { at: 0, v: HAND.lRest },
          { at: negado, v: HAND.lCheek },
          { at: recorrer, v: HAND.lChin },
          { at: cada, v: HAND.lChest },
          { at: compartilhe, v: HAND.lCheer },
        ]}
        right={[
          { at: 0, v: HAND.rPhoneClose },
          { at: cada, v: HAND.rPhone },
          { at: compartilhe, v: HAND.rShow },
        ]}
        screen={[
          { at: 0, v: "wait" },
          { at: negado, v: "alert" },
          { at: cada, v: "shield" },
          { at: compartilhe, v: "share" },
        ]}
        bandage={[{ at: 0, v: 1 }]}
      />
      <div style={{ opacity: 1 - stampOut }}>
        <Stamp at={negado} text="PEDIDO NEGADO" color={COLORS.red} x={540} y={640} rotate={-7} size={64} />
      </div>
      <AbsoluteFill style={{ alignItems: "center", top: 250 }}>
        <PathChoice
          at={recorrer}
          options={[
            { at: recorrer, title: "Recurso no INSS", sub: "Pedido de revisão da decisão" },
            { at: justica, title: "Ação na Justiça", sub: "Com orientação profissional" },
          ]}
        />
      </AbsoluteFill>
      {frame >= compartilhe ? (
        <div
          style={{
            position: "absolute",
            left: 540,
            top: 680,
            transform: `translate(-50%,-50%) scale(${share})`,
            display: "flex",
            alignItems: "center",
            gap: 16,
            padding: "16px 32px",
            borderRadius: 999,
            background: "rgba(11,20,38,.92)",
            border: `2px solid ${COLORS.gold}`,
            fontFamily: FONTS.display,
            fontWeight: 800,
            fontSize: 36,
            color: COLORS.white,
            whiteSpace: "nowrap",
          }}
        >
          <Icon name="share" size={44} /> Compartilhe com quem precisa
        </div>
      ) : null}
      <EndCard progress={ease(frame, [endAt, endAt + 14], [0, 1])} drawFrom={endAt} title="CONHEÇA SEUS DIREITOS" mark="scales" />
    </AbsoluteFill>
  );
};
