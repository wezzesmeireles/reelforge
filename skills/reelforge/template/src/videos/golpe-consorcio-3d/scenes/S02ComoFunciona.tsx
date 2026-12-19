import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../../animations/motion";
import { GraphicBackdrop, Particles } from "../../../components/Backgrounds";
import { AlertPulse } from "../../../components/Overlays";
import { Calendar3D, Coin, CoinRain, Paper3D, Phone3D, Stage3D, useEnter } from "../../../components/three/Kit3D";
import { COLORS } from "../../../config/brand";
import { cueFrame } from "../timeline";
import { StepPill, Window } from "../ui";

const ID = "s02-como-funciona";

/** Cena 02 — Como o golpe funciona: a câmera viaja da promessa (celular) ao pagamento (moedas), à assinatura (contrato), à espera (calendário) e ao vazio (o dinheiro não chega). */
export const S02ComoFunciona: React.FC = () => {
  const frame = useCurrentFrame();
  const vendedor = cueFrame(ID, "vendedor");
  const jura = cueFrame(ID, "jura");
  const paga = cueFrame(ID, "paga");
  const assina = cueFrame(ID, "assina");
  const espera = cueFrame(ID, "espera");
  const dinheiro = cueFrame(ID, "dinheiro");
  const nunca = cueFrame(ID, "nunca");
  const phone = useEnter(Math.max(0, vendedor - 8));
  const paper = useEnter(assina - 10);
  const cal = useEnter(espera - 10);
  const sign = ease(frame, [assina, assina + 22], [0, 1]);
  const vanish = ease(frame, [nunca - 2, nunca + 18], [1, 0]);
  const t = frame / 30;
  const X = { phone: 0, paper: 3.2, cal: 6.4, empty: 9.6 };
  const cam = (x: number, z = 7.4) => ({ x, y: 0.3, z, tx: x, ty: -0.05, tz: 0 });
  return (
    <AbsoluteFill>
      <GraphicBackdrop accent={frame > nunca ? COLORS.red : COLORS.gold} />
      <Particles count={14} />
      <Stage3D
        cam={[
          { at: 0, v: cam(X.phone, 8.5) },
          { at: jura, v: cam(X.phone, 7) },
          { at: paga, v: cam(X.phone + 1.2, 7.8) },
          { at: assina - 4, v: cam(X.paper) },
          { at: espera - 4, v: cam(X.cal) },
          { at: dinheiro - 4, v: cam(X.empty, 6.6) },
        ]}
        alarm={ease(frame, [nunca, nunca + 10], [0, 1])}
      >
        <Phone3D position={[X.phone, -0.1 + (1 - phone) * -3, 0]} rotation={[0, 0.25 * Math.sin(t), 0]} message="Você já sai CONTEMPLADO! Crédito liberado em 5 dias." show={ease(frame, [jura - 4, jura + 6], [0, 1])} />
        <CoinRain at={paga - 4} count={18} seed="s2" spread={1.1} y0={3} />
        <Paper3D position={[X.paper, -0.1 + (1 - paper) * 3.5, 0]} rotation={[-0.08, -0.2 + Math.sin(t) * 0.08, (1 - paper) * 0.6]} sign={sign} title="CONTRATO" />
        <Calendar3D position={[X.cal, -0.1, 0]} rotation={[0.05, (1 - cal) * 3 + (frame - espera) * 0.03, 0]} scale={cal} label="?" />
        {/* pedestal onde o crédito deveria chegar: vazio */}
        <group position={[X.empty, -0.55, 0]}>
          <mesh castShadow receiveShadow>
            <cylinderGeometry args={[0.9, 1, 0.3, 48]} />
            <meshStandardMaterial color="#1C2E52" metalness={0.6} roughness={0.35} />
          </mesh>
          {[0, 1, 2, 3, 4].map((i) => (
            <Coin key={i} position={[(i - 2) * 0.12, 0.2 + i * 0.07, 0]} rotation={[0, 0, 0]} scale={vanish * (1 - i * 0.05)} />
          ))}
        </group>
      </Stage3D>
      <Window from={vendedor} to={paga - 2}>
        <StepPill at={vendedor} n="1" text="A PROMESSA" />
      </Window>
      <Window from={paga} to={assina - 2}>
        <StepPill at={paga} n="2" text="VOCÊ PAGA" />
      </Window>
      <Window from={assina} to={espera - 2}>
        <StepPill at={assina} n="3" text="VOCÊ ASSINA" />
      </Window>
      <Window from={espera} to={dinheiro - 2}>
        <StepPill at={espera} n="4" text="VOCÊ ESPERA" />
      </Window>
      <StepPill at={dinheiro} n="✕" text="NADA CHEGA" tone="red" />
      <AlertPulse at={nunca} duration={22} />
    </AbsoluteFill>
  );
};
