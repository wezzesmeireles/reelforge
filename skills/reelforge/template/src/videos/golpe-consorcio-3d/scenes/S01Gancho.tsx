import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ease } from "../../../animations/motion";
import { GraphicBackdrop, Particles } from "../../../components/Backgrounds";
import { AlertPulse, AlertTitle, GoldTitle } from "../../../components/Overlays";
import { Card3D, CoinRain, Stage3D, useEnter } from "../../../components/three/Kit3D";
import { COLORS } from "../../../config/brand";
import { cueFrame } from "../timeline";
import { Window } from "../ui";

const ID = "s01-gancho";

/** Cena 01 — Gancho: a "carta de crédito garantida" gira dourada sob uma chuva de moedas; no "golpe" ela vira e mostra o verso vermelho. */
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
      <GraphicBackdrop accent={alarm > 0.5 ? COLORS.red : COLORS.gold} />
      <Particles count={18} />
      <Stage3D
        alarm={alarm}
        cam={[
          { at: 0, v: { x: 0, y: 0.6, z: 10, tx: 0, ty: 0, tz: 0 } },
          { at: credito, v: { x: 0.4, y: 0.3, z: 8, tx: 0, ty: 0, tz: 0 } },
          { at: cuidado, v: { x: -0.3, y: 0.1, z: 7.2, tx: 0, ty: -0.1, tz: 0 } },
          { at: golpe, v: { x: 0, y: 0, z: 6.6, tx: 0, ty: -0.1, tz: 0 } },
        ]}
        shake={[{ at: 0, v: 0 }, { at: golpe, v: 1 }, { at: golpe + 12, v: 0 }]}
      >
        <Card3D position={[0, -0.15 + Math.sin(t * 1.6) * 0.06, 0]} rotation={[0.12 + Math.sin(t) * 0.05, -0.5 + inP * 0.5 + Math.sin(t * 0.8) * 0.18 + flip * Math.PI, 0.04]} scale={0.6 + inP * 0.4} />
        <CoinRain at={dias - 6} count={30} seed="s1" />
      </Stage3D>
      <Window from={credito} to={cuidado - 2}>
        <GoldTitle at={credito} lines={["CRÉDITO", "GARANTIDO?"]} top={250} size={110} />
      </Window>
      <AlertTitle at={cuidado} top={230} />
      <AlertPulse at={cuidado} duration={14} />
      <AlertPulse at={golpe} duration={26} />
    </AbsoluteFill>
  );
};
