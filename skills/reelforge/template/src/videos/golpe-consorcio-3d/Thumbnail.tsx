import React from "react";
import { AbsoluteFill } from "remotion";
import { FilmFinish, GraphicBackdrop, Particles } from "../../components/Backgrounds";
import { AlertTitle } from "../../components/Overlays";
import { Card3D, Coin, Stage3D } from "../../components/three/Kit3D";
import { COLORS } from "../../config/brand";
import { FONTS } from "../../config/fonts";

/** Capa vertical: a carta de crédito virando GOLPE, com moedas no ar. */
export const Thumbnail: React.FC = () => (
  <AbsoluteFill style={{ background: COLORS.navy }}>
    <GraphicBackdrop accent={COLORS.red} />
    <Particles count={20} />
    <Stage3D cam={[{ at: 0, v: { x: 0.2, y: 0.2, z: 6.8, tx: 0, ty: -0.2, tz: 0 } }]} alarm={0.7}>
      <Card3D position={[0, -0.2, 0]} rotation={[0.12, 2.55, 0.08]} scale={1} />
      {[
        [-1.2, 1.0, 0.6],
        [1.3, 0.8, 0.2],
        [-1.0, -1.3, 0.8],
        [1.1, -1.1, 0.5],
        [0.2, 1.3, -0.4],
      ].map((p, i) => (
        <Coin key={i} position={p as [number, number, number]} rotation={[1 + i, i * 0.7, i]} scale={0.9} />
      ))}
    </Stage3D>
    <AlertTitle at={-60} top={300} />
    <AbsoluteFill style={{ top: 1430, alignItems: "center" }}>
      <div style={{ padding: "18px 36px", borderRadius: 20, background: "rgba(11,20,38,.92)", border: `3px solid ${COLORS.gold}`, fontFamily: FONTS.display, fontWeight: 900, fontSize: 56, color: COLORS.white, textAlign: "center", lineHeight: 1.1 }}>
        Crédito garantido
        <br />
        <span style={{ color: COLORS.gold }}>em poucos dias?</span>
      </div>
    </AbsoluteFill>
    <FilmFinish />
  </AbsoluteFill>
);
