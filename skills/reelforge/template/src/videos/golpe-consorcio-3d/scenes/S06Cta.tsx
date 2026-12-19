import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../../animations/motion";
import { Arrow3D, Bubble3D, Scales3D, Stage3D, Text3D, useEnter } from "../../../components/three/Kit3D";
import { cueFrame } from "../timeline";

const ID = "s06-cta";

/** Cena 06 — "CAIU NESSA?" em 3D com a balança; a pergunta final vira letras 3D, o balão de comentário gira e a seta aponta para os comentários. Nunca para de mexer. */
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
      <Stage3D
        orbit={0.18}
        cam={[
          { at: 0, v: { x: 0, y: 1.3, z: 9, tx: 0, ty: 0.4, tz: 0 } },
          { at: direitos, v: { x: 0.9, y: 0.5, z: 7.4, tx: 0, ty: 0.35, tz: 0 } },
          { at: agora, v: { x: -0.6, y: 0.4, z: 7.2, tx: 0, ty: 0.4, tz: 0 } },
          { at: comenta, v: { x: 0.4, y: 0.2, z: 6.8, tx: 0, ty: 0.4, tz: 0 } },
        ]}
      >
        <Text3D text="CAIU" at={caiu} exitAt={agora - 4} position={[0, 2.0, -0.4]} size={0.5} mat="white" />
        <Text3D text="NESSA?" at={caiu + 5} exitAt={agora - 4} position={[0, 1.4, -0.4]} size={0.56} mat="gold" />
        <Scales3D position={[0 - away * 3.5, -0.25, 0]} scale={Math.max(0.001, scales * 0.9)} tilt={ease(frame, [caiu, direitos], [0.35, 0])} />
        <Text3D text="VOCÊ JÁ RECEBEU" at={recebeu - 4} position={[0, 2.05, -0.4]} size={0.3} mat="white" maxWidth={2.3} />
        <Text3D text="UMA PROPOSTA" at={recebeu} position={[0, 1.62, -0.4]} size={0.34} mat="gold" maxWidth={2.3} />
        <Text3D text="ASSIM?" at={recebeu + 6} position={[0, 1.18, -0.4]} size={0.4} mat="gold" />
        <Bubble3D position={[-0.45, -0.25 + Math.sin(t * 2) * 0.06, 0.5]} rotation={[0.1, Math.sin(t * 1.3) * 0.35, Math.sin(t) * 0.05]} scale={Math.max(0.001, bubble * 0.46)} text="?" />
        <Text3D text="COMENTA AÍ" at={comenta} position={[0, 0.62, 0.3]} size={0.3} mat="green" maxWidth={2.2} stagger={0.8} />
        {frame >= comenta ? <Arrow3D position={[0.85, -0.15, 0.7]} scale={0.7} mat="green" /> : null}
      </Stage3D>
    </AbsoluteFill>
  );
};
