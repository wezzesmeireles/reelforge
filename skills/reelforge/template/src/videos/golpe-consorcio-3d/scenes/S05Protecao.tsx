import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Bank3D, CheckBadge, DocCard, Panel3D, Stage3D, Text3D, useEnter } from "../../../components/three/Kit3D";
import { cueFrame } from "../timeline";

const ID = "s05-protecao";

/** Cena 05 — O prédio do Banco Central sobe do chão com o painel da dica; a câmera desliza até a pilha de documentos com "GUARDE TUDO" em 3D. */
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
  const d0 = useEnter(contrato - 4);
  const d1 = useEnter(comprovantes - 4);
  const d2 = useEnter(conversas - 4);
  const docs = [d0, d1, d2];
  const X = 4.4;
  const t = frame / 30;
  return (
    <AbsoluteFill>
      <Stage3D
        orbit={0.13}
        cam={[
          { at: 0, v: { x: -1.6, y: 1.8, z: 9.4, tx: 0, ty: 0.3, tz: 0 } },
          { at: confira, v: { x: 0.8, y: 0.6, z: 7.8, tx: 0, ty: 0.3, tz: 0 } },
          { at: guarde - 4, v: { x: X - 0.6, y: 0.5, z: 7.4, tx: X, ty: 0.35, tz: 0 } },
        ]}
      >
        <Panel3D at={confira} exitAt={guarde - 4} kicker="Antes de assinar" title="Confira a autorização" body="A administradora precisa ser autorizada pelo Banco Central." source="Lei nº 11.795/2008, arts. 6º e 7º, I" tone="green" position={[0, 1.7, -0.6]} width={2.8} />
        <Bank3D position={[0, -0.15, 0]} rotation={[0, -0.25 + Math.sin(t * 0.5) * 0.05, 0]} scale={0.72} rise={rise} />
        <CheckBadge position={[1.0, -0.55, 1.0]} scale={Math.max(0.001, badge * 0.6)} />
        <Text3D text="GUARDE TUDO" at={guarde} position={[X, 1.75, -0.3]} size={0.44} mat="gold" />
        {[
          { label: "CONTRATO", c: "#C5A572" },
          { label: "COMPROVANTES", c: "#2FBF71" },
          { label: "CONVERSAS", c: "#2F6FED" },
        ].map((d, i) => (
          <DocCard key={d.label} label={d.label} color={d.c} position={[X + (1 - docs[i]) * (i - 1) * 4, 0.75 - i * 0.6 + (1 - docs[i]) * 3, i * 0.08]} rotation={[-0.1, -0.12 + (1 - docs[i]) * 1.5, (i - 1) * 0.05]} scale={0.85} />
        ))}
      </Stage3D>
    </AbsoluteFill>
  );
};
