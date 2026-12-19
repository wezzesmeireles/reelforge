import React from "react";
import { AbsoluteFill } from "remotion";
import { HomeBackdrop, Particles } from "../../../components/Backgrounds";
import { AlertPulse } from "../../../components/Overlays";
import { EXPR, HAND } from "../../../components/Victim";
import { cueFrame, sceneFrames } from "../timeline";
import { AnaReaction, SpinClock, TaskStack } from "../ui";

const ID = "s02-dor";

/** Cena 02 — A dor: as tarefas de edição se empilham, o relógio dispara de "horas" para "dias" e a Ana entra em pânico. */
export const S02Dor: React.FC = () => {
  const { duration } = sceneFrames(ID);
  const roteiro = cueFrame(ID, "roteiro");
  const gravacao = cueFrame(ID, "gravacao");
  const narracao = cueFrame(ID, "narracao");
  const legenda = cueFrame(ID, "legenda");
  const edicao = cueFrame(ID, "edicao");
  const fazer = cueFrame(ID, "fazer");
  const horas = cueFrame(ID, "horas");
  const dias = cueFrame(ID, "dias");
  return (
    <AbsoluteFill>
      <HomeBackdrop mood="alert" />
      <Particles count={10} />
      <AnaReaction
        duration={duration}
        expr={[
          { at: 0, v: EXPR.worried },
          { at: horas, v: EXPR.shocked },
          { at: dias, v: EXPR.sad },
        ]}
        left={[
          { at: 0, v: HAND.lRest },
          { at: roteiro, v: HAND.lChin },
          { at: edicao, v: HAND.lHead },
          { at: horas, v: HAND.lCheek },
          { at: dias, v: HAND.lHead },
        ]}
        right={[
          { at: 0, v: HAND.rPhone },
          { at: horas, v: HAND.rRest },
        ]}
        screen={[{ at: 0, v: "wait" }]}
        tremble={[
          { at: 0, v: 0 },
          { at: horas, v: 1 },
        ]}
      />
      <TaskStack
        x={80}
        y={290}
        stressAt={horas}
        items={[
          { at: roteiro, label: "Roteiro" },
          { at: gravacao, label: "Gravação" },
          { at: narracao, label: "Narração" },
          { at: legenda, label: "Legenda" },
          { at: edicao, label: "Edição" },
        ]}
      />
      <SpinClock at={fazer - 2} daysAt={dias} x={620} y={330} />
      <AlertPulse at={dias} duration={20} />
    </AbsoluteFill>
  );
};
