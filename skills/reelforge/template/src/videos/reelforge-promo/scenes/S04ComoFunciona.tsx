import React from "react";
import { AbsoluteFill } from "remotion";
import { GraphicBackdrop, Particles } from "../../../components/Backgrounds";
import { EXPR, HAND } from "../../../components/Victim";
import { COLORS } from "../palette";
import { cueFrame, sceneFrames } from "../timeline";
import { AnaReaction, Pipeline } from "../ui";

const ID = "s04-como-funciona";

/** Cena 04 — Como funciona: cada etapa da linha de produção acende quando é falada. */
export const S04ComoFunciona: React.FC = () => {
  const { duration } = sceneFrames(ID);
  const escreve = cueFrame(ID, "escreve");
  const gera = cueFrame(ID, "gera");
  const anima = cueFrame(ID, "anima");
  const sincroniza = cueFrame(ID, "sincroniza");
  const efeitos = cueFrame(ID, "efeitos");
  const original = cueFrame(ID, "original");
  return (
    <AbsoluteFill>
      <GraphicBackdrop accent={COLORS.gold} />
      <Particles count={18} />
      <AnaReaction
        duration={duration}
        expr={[
          { at: 0, v: EXPR.thinking },
          { at: anima, v: EXPR.happy },
          { at: sincroniza, v: EXPR.curious },
          { at: original, v: EXPR.excited },
        ]}
        left={[
          { at: 0, v: HAND.lChin },
          { at: anima, v: HAND.lCheer },
          { at: sincroniza, v: HAND.lChin },
          { at: original, v: HAND.lUp },
        ]}
        right={[{ at: 0, v: HAND.rPhone }]}
        screen={[{ at: 0, v: "share" }]}
      />
      <Pipeline
        top={250}
        steps={[
          { at: escreve, label: "Roteiro", detail: "escrito e com fatos conferidos", icon: "script" },
          { at: gera, label: "Narração", detail: "voz natural no ElevenLabs", icon: "mic" },
          { at: anima, label: "Personagem", detail: "motion design animado", icon: "person" },
          { at: sincroniza, label: "Legendas", detail: "palavra por palavra", icon: "cc" },
          { at: efeitos, label: "Som", detail: "efeitos + trilha original", icon: "music" },
        ]}
      />
    </AbsoluteFill>
  );
};
