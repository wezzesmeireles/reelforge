import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../../animations/motion";
import { AlertPulse } from "../../../components/Overlays";
import { Calendar3D, Coin, CoinRain, Paper3D, Phone3D, Stage3D, Text3D, useEnter } from "../../../components/three/Kit3D";
import { cueFrame } from "../timeline";

const ID = "s02-como-funciona";

/** Cena 02 — A câmera viaja por um corredor 3D: promessa → pagamento → assinatura → espera → nada; cada etapa tem o rótulo em letras 3D sobre o objeto. */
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
  const X = { phone: 0, paper: 3.4, cal: 6.8, empty: 10.2 };
  const cam = (x: number, z = 7.4, y = 0.5) => ({ x: x - 0.8, y, z, tx: x, ty: 0.35, tz: 0 });
  return (
    <AbsoluteFill>
      <Stage3D
        orbit={0.12}
        cam={[
          { at: 0, v: cam(X.phone, 9, 1.6) },
          { at: jura, v: cam(X.phone, 7.2) },
          { at: paga, v: cam(X.phone + 1.4, 8) },
          { at: assina - 4, v: cam(X.paper) },
          { at: espera - 4, v: cam(X.cal) },
          { at: dinheiro - 4, v: cam(X.empty, 6.8, 0.2) },
        ]}
        alarm={ease(frame, [nunca, nunca + 10], [0, 1])}
      >
        <Text3D text="1. A PROMESSA" at={vendedor} exitAt={paga - 4} position={[X.phone, 1.85, -0.3]} size={0.34} mat="gold" />
        <Phone3D position={[X.phone, -0.05 + (1 - phone) * -3, 0]} rotation={[0, 0.25 * Math.sin(t), 0]} scale={0.9} message="Você já sai CONTEMPLADO! Crédito liberado em 5 dias." show={ease(frame, [jura - 4, jura + 6], [0, 1])} />
        <Text3D text="2. VOCÊ PAGA" at={paga} exitAt={assina - 6} position={[X.phone + 1.6, 1.25, 0.2]} size={0.3} mat="gold" />
        <CoinRain at={paga - 4} count={18} seed="s2" spread={1.1} y0={3} />
        <Text3D text="3. VOCÊ ASSINA" at={assina - 4} exitAt={espera - 6} position={[X.paper, 1.75, -0.3]} size={0.32} mat="gold" />
        <Paper3D position={[X.paper, 0 + (1 - paper) * 3.5, 0]} rotation={[-0.08, -0.2 + Math.sin(t) * 0.08, (1 - paper) * 0.6]} scale={0.95} sign={sign} title="CONTRATO" />
        <Text3D text="4. VOCÊ ESPERA" at={espera - 4} exitAt={dinheiro - 6} position={[X.cal, 1.6, -0.3]} size={0.32} mat="gold" />
        <Calendar3D position={[X.cal, 0, 0]} rotation={[0.05, (1 - cal) * 3 + (frame - espera) * 0.03, 0]} scale={cal} label="?" />
        <Text3D text="NADA CHEGA" at={dinheiro} position={[X.empty, 1.45, -0.3]} size={0.42} mat="red" maxWidth={2.3} />
        <group position={[X.empty, -0.3, 0]}>
          <mesh castShadow receiveShadow>
            <cylinderGeometry args={[0.9, 1, 0.3, 48]} />
            <meshStandardMaterial color="#1C2E52" metalness={0.7} roughness={0.3} />
          </mesh>
          {[0, 1, 2, 3, 4].map((i) => (
            <Coin key={i} position={[(i - 2) * 0.12, 0.2 + i * 0.07, 0]} rotation={[0, 0, 0]} scale={Math.max(0.001, vanish * (1 - i * 0.05))} />
          ))}
        </group>
      </Stage3D>
      <AlertPulse at={nunca} duration={22} />
    </AbsoluteFill>
  );
};
