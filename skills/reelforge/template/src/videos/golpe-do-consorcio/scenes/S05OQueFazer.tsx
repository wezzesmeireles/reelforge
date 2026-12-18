import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { GraphicBackdrop, Particles } from "../../../components/Backgrounds";
import { Checklist, Icon } from "../../../components/BRoll";
import { COLORS } from "../../../config/brand";
import { FONTS } from "../../../config/fonts";
import { cueFrame } from "../timeline";

const ID = "s05-o-que-fazer";

/** Cena 05 — O que fazer: checklist animado das provas, sincronizado à fala. */
export const S05OQueFazer: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fundamentais = cueFrame(ID, "fundamentais");
  const seal = spring({ frame: frame - fundamentais, fps, config: { damping: 11, stiffness: 150 } });
  const cardScale = interpolate(seal, [0, 1], [1, 0.94]);
  return (
    <AbsoluteFill>
      <GraphicBackdrop />
      <Particles count={16} />
      <AbsoluteFill style={{ alignItems: "center", top: 300, transform: `scale(${cardScale})` }}>
        <Checklist
          at={0}
          items={[
            { at: cueFrame(ID, "comprovantes"), label: "Comprovantes", detail: "Pix, boletos e recibos", icon: <Icon name="receipt" /> },
            { at: cueFrame(ID, "contratos"), label: "Contratos", detail: "Proposta e contrato assinado", icon: <Icon name="doc" /> },
            { at: cueFrame(ID, "anuncios"), label: "Anúncios", detail: "Prints de posts e propagandas", icon: <Icon name="ad" /> },
            { at: cueFrame(ID, "conversas"), label: "Conversas", detail: "Mensagens e áudios com o vendedor", icon: <Icon name="chat" /> },
          ]}
        />
      </AbsoluteFill>
      {frame >= fundamentais ? (
        <div
          style={{
            position: "absolute",
            left: 540,
            top: 1185,
            transform: `translate(-50%,-50%) scale(${seal}) rotate(${(1 - seal) * -30}deg)`,
            padding: "16px 34px",
            borderRadius: 999,
            background: `linear-gradient(90deg, ${COLORS.goldDark}, ${COLORS.gold})`,
            color: COLORS.navy,
            fontFamily: FONTS.display,
            fontWeight: 900,
            fontSize: 40,
            letterSpacing: 1,
            boxShadow: "0 20px 60px rgba(0,0,0,.5), 0 0 40px rgba(197,165,114,.45)",
            whiteSpace: "nowrap",
          }}
        >
          GUARDE TUDO ORGANIZADO
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
