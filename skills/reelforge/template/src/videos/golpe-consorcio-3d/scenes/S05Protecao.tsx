import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { GraphicBackdrop, Particles } from "../../../components/Backgrounds";
import { LawCard } from "../../../components/Overlays";
import { Bank3D, CheckBadge, DocCard, Stage3D, useEnter } from "../../../components/three/Kit3D";
import { cueFrame } from "../timeline";
import { StepPill, Window } from "../ui";

const ID = "s05-protecao";

/** Cena 05 — Como se proteger: o prédio do Banco Central sobe e ganha o selo de "autorizada"; depois contrato, comprovantes e conversas se empilham. */
export const S05Protecao: React.FC = () => {
  const frame = useCurrentFrame();
  const confira = cueFrame(ID, "confira");
  const autorizada = cueFrame(ID, "autorizada");
  const guarde = cueFrame(ID, "guarde");
  const contrato = cueFrame(ID, "contrato");
  const comprovantes = cueFrame(ID, "comprovantes");
  const conversas = cueFrame(ID, "conversas");
  const rise = useEnter(confira - 6, { damping: 16, stiffness: 70, mass: 1.2 });
  const badge = useEnter(autorizada, { damping: 9, stiffness: 200, mass: 0.6 });
  const docs = [contrato, comprovantes, conversas].map((at) => useEnter(at - 4)); // eslint-disable-line react-hooks/rules-of-hooks
  const X = 4.2;
  const t = frame / 30;
  return (
    <AbsoluteFill>
      <GraphicBackdrop />
      <Particles count={16} />
      <Stage3D
        cam={[
          { at: 0, v: { x: -0.8, y: 0.9, z: 9, tx: 0, ty: -0.4, tz: 0 } },
          { at: confira, v: { x: 0.5, y: 0.5, z: 7.4, tx: 0, ty: -0.45, tz: 0 } },
          { at: guarde - 4, v: { x: X, y: 0.4, z: 7.2, tx: X, ty: -0.35, tz: 0 } },
        ]}
      >
        <Bank3D position={[0, -0.4, 0]} rotation={[0, -0.25 + Math.sin(t * 0.5) * 0.05, 0]} scale={0.72} rise={rise} />
        <CheckBadge position={[1.05, -0.95, 1.0]} scale={badge * 0.6} />
        {[
          { label: "CONTRATO", c: "#C5A572" },
          { label: "COMPROVANTES", c: "#2FBF71" },
          { label: "CONVERSAS", c: "#2F6FED" },
        ].map((d, i) => (
          <DocCard key={d.label} label={d.label} color={d.c} position={[X + (1 - docs[i]) * (i - 1) * 4, 0.35 - i * 0.56 + (1 - docs[i]) * 3, i * 0.08]} rotation={[-0.1, -0.12 + (1 - docs[i]) * 1.5, (i - 1) * 0.05]} scale={0.85} />
        ))}
      </Stage3D>
      <Window from={confira} to={guarde - 4}>
        <LawCard at={confira} kicker="ANTES DE ASSINAR" title="Confira a autorização" body="A administradora precisa ser autorizada pelo Banco Central." source="Lei nº 11.795/2008, arts. 6º e 7º, I" top={240} tone="green" icon="check" />
      </Window>
      <StepPill at={guarde} n="✓" text="GUARDE TUDO" />
    </AbsoluteFill>
  );
};
