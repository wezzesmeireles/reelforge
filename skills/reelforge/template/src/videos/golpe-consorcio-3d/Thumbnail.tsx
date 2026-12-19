import React from "react";
import { AbsoluteFill } from "remotion";
import { FilmFinish } from "../../components/Backgrounds";
import { Card3D, Coin, Stage3D, Text3D } from "../../components/three/Kit3D";
import { COLORS } from "../../config/brand";
import { FONTS } from "../../config/fonts";

/** Capa vertical 3D: "GOLPE DO CONSÓRCIO" em letras 3D e a carta de crédito virando GOLPE. */
export const Thumbnail: React.FC = () => (
  <AbsoluteFill style={{ background: COLORS.navy }}>
    <Stage3D cam={[{ at: 0, v: { x: 0.5, y: 0.6, z: 7.4, tx: 0, ty: 0.35, tz: 0 } }]} alarm={0.6} orbit={0}>
      <Text3D text="GOLPE DO" at={-60} position={[0, 2.0, -0.4]} size={0.46} mat="white" />
      <Text3D text="CONSÓRCIO" at={-60} position={[0, 1.4, -0.4]} size={0.56} mat="red" />
      <Card3D position={[0, -0.25, 0.2]} rotation={[0.12, 2.55, 0.08]} scale={0.95} />
      {[
        [-1.25, 0.6, 0.8],
        [1.3, 0.5, 0.4],
        [-1.0, -1.0, 1.0],
        [1.15, -0.9, 0.7],
      ].map((p, i) => (
        <Coin key={i} position={p as [number, number, number]} rotation={[1 + i, i * 0.7, i]} scale={0.85} />
      ))}
    </Stage3D>
    <AbsoluteFill style={{ top: 1440, alignItems: "center" }}>
      <div style={{ padding: "18px 36px", borderRadius: 20, background: "rgba(11,20,38,.9)", border: `3px solid ${COLORS.gold}`, fontFamily: FONTS.display, fontWeight: 900, fontSize: 56, color: COLORS.white, textAlign: "center", lineHeight: 1.1 }}>
        Crédito garantido
        <br />
        <span style={{ color: COLORS.gold }}>em poucos dias?</span>
      </div>
    </AbsoluteFill>
    <FilmFinish />
  </AbsoluteFill>
);
