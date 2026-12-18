import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Key } from "../animations/keyframes";
import { Expr, Look, Pt, Screen, Victim } from "./Victim";

/**
 * Enquadramento da personagem com "câmera": rosto em (faceX, faceY),
 * push-in suave, entrada com mola e tremor opcional.
 */
export const CharacterShot: React.FC<{
  faceY: number;
  width: number;
  faceX?: number;
  duration: number;
  zoomFrom?: number;
  zoomTo?: number;
  enterFrom?: "bottom" | "none";
  look?: Look;
  thermometer?: Key<number>[];
  sick?: Key<number>[];
  hardHat?: boolean;
  bandage?: Key<number>[];
  phone?: boolean;
  expr: Key<Expr>[];
  left: Key<Pt>[];
  right: Key<Pt>[];
  screen?: Key<Screen>[];
  tremble?: Key<number>[];
}> = ({ faceY, width, faceX = 540, duration, zoomFrom = 1, zoomTo = 1.06, enterFrom = "bottom", ...rig }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const k = width / 500;
  const top = faceY - 246 * k;
  const left = faceX - 250 * k;
  const z = interpolate(frame, [0, duration], [zoomFrom, zoomTo], { easing: Easing.inOut(Easing.sin), extrapolateRight: "clamp" });
  const inP = enterFrom === "bottom" ? spring({ frame, fps, config: { damping: 16, stiffness: 90 } }) : 1;
  return (
    <AbsoluteFill style={{ transform: `translateY(${(1 - inP) * 500}px) scale(${z})`, transformOrigin: `${faceX}px ${faceY}px` }}>
      <div style={{ position: "absolute", left: left - 60, top: top + 300 * k, width: 500 * k + 120, height: 720 * k, background: "radial-gradient(50% 40% at 50% 30%, rgba(0,0,0,.45), transparent 70%)", filter: "blur(24px)" }} />
      <Victim {...rig} style={{ position: "absolute", left, top, width: 500 * k, height: 720 * k }} />
    </AbsoluteFill>
  );
};
