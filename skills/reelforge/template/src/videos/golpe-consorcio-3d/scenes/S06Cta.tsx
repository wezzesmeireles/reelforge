import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../../animations/motion";
import { GraphicBackdrop, Particles } from "../../../components/Backgrounds";
import { GoldTitle } from "../../../components/Overlays";
import { Bubble3D, Scales3D, Stage3D, useEnter } from "../../../components/three/Kit3D";
import { cueFrame } from "../timeline";
import { QuestionCard, Window } from "../ui";

const ID = "s06-cta";

/** Cena 06 — Pergunta final: a balança dos direitos e, em seguida, o balão de comentário em 3D. O último quadro segue em movimento. */
export const S06Cta: React.FC = () => {
  const frame = useCurrentFrame();
  const caiu = cueFrame(ID, "caiu");
  const direitos = cueFrame(ID, "direitos");
  const agora = cueFrame(ID, "agora");
  const recebeu = cueFrame(ID, "recebeu");
  const comenta = cueFrame(ID, "comenta");
  const scales = useEnter(Math.max(0, caiu));
  const bubble = useEnter(agora - 2, { damping: 9, stiffness: 180, mass: 0.7 });
  const away = ease(frame, [agora - 4, agora + 10], [0, 1]);
  const t = frame / 30;
  return (
    <AbsoluteFill>
      <GraphicBackdrop />
      <Particles count={24} />
      <Stage3D
        cam={[
          { at: 0, v: { x: 0, y: 0.6, z: 8.6, tx: 0, ty: -0.3, tz: 0 } },
          { at: direitos, v: { x: 0.6, y: 0.3, z: 7, tx: 0, ty: -0.4, tz: 0 } },
          { at: agora, v: { x: -0.4, y: 0.2, z: 6.8, tx: 0, ty: -0.5, tz: 0 } },
          { at: comenta, v: { x: 0.3, y: 0.1, z: 6.2, tx: 0, ty: -0.55, tz: 0 } },
        ]}
      >
        <Scales3D position={[0 - away * 3.5, -0.25, 0]} scale={scales * 0.9} tilt={ease(frame, [caiu, direitos], [0.35, 0])} />
        <Bubble3D position={[0, -0.45 + Math.sin(t * 2) * 0.06, 0.5]} rotation={[0.1, Math.sin(t * 1.3) * 0.35, Math.sin(t) * 0.05]} scale={bubble * 0.6} text="?" />
      </Stage3D>
      <Window from={caiu} to={recebeu - 6}>
        <GoldTitle at={caiu} lines={["CAIU", "NESSA?"]} top={260} size={120} />
      </Window>
      <QuestionCard at={recebeu - 4} ctaAt={comenta} top={230} />
    </AbsoluteFill>
  );
};
