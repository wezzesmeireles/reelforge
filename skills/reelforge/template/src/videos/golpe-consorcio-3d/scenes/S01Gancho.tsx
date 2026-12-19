import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ease } from "../../../animations/motion";
import { AlertPulse } from "../../../components/Overlays";
import { Card3D, CoinRain, Stage3D, Text3D, useEnter } from "../../../components/three/Kit3D";
import { cueFrame } from "../timeline";

const ID = "s01-gancho";

/** Cena 01 — Gancho: câmera mergulha do alto; "CRÉDITO GARANTIDO?" em letras 3D; a carta dourada vira GOLPE. */
export const S01Gancho: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const credito = cueFrame(ID, "credito");
  const dias = cueFrame(ID, "dias");
  const cuidado = cueFrame(ID, "cuidado");
  const golpe = cueFrame(ID, "golpe");
  const inP = useEnter(0);
  const flip = useEnter(golpe - 2, { damping: 11, stiffness: 140, mass: 0.8 });
  const alarm = ease(frame, [cuidado - 4, cuidado + 8], [0, 1]);
  const t = frame / fps;
  return (
    <AbsoluteFill>
      <Stage3D
        alarm={alarm}
        orbit={0.16}
        cam={[
          { at: 0, v: { x: 2.2, y: 3.2, z: 11, tx: 0, ty: 0.4, tz: 0 } },
          { at: credito, v: { x: 0.8, y: 1, z: 8.2, tx: 0, ty: 0.35, tz: 0 } },
          { at: cuidado, v: { x: -0.6, y: 0.4, z: 7.4, tx: 0, ty: 0.3, tz: 0 } },
          { at: golpe, v: { x: 0, y: 0.1, z: 6.9, tx: 0, ty: 0.3, tz: 0 } },
        ]}
        shake={[{ at: 0, v: 0 }, { at: golpe, v: 1 }, { at: golpe + 12, v: 0 }]}
      >
        <Text3D text="CRÉDITO" at={credito} exitAt={cuidado - 3} position={[0, 2.05, -0.4]} size={0.46} mat="white" />
        <Text3D text="GARANTIDO?" at={credito + 6} exitAt={cuidado - 3} position={[0, 1.45, -0.4]} size={0.5} mat="gold" />
        <Text3D text="GOLPE DO" at={cuidado} position={[0, 2.05, -0.4]} size={0.46} mat="white" />
        <Text3D text="CONSÓRCIO" at={cuidado + 5} position={[0, 1.42, -0.4]} size={0.55} mat="red" />
        <Card3D position={[0, -0.1 + Math.sin(t * 1.6) * 0.06, 0.2]} rotation={[0.12 + Math.sin(t) * 0.05, -0.5 + inP * 0.5 + Math.sin(t * 0.8) * 0.18 + flip * Math.PI, 0.04]} scale={(0.6 + inP * 0.4) * 0.92} />
        <CoinRain at={dias - 6} count={30} seed="s1" />
      </Stage3D>
      <AlertPulse at={cuidado} duration={14} />
      <AlertPulse at={golpe} duration={26} />
    </AbsoluteFill>
  );
};
