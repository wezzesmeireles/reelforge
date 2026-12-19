import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { AlertPulse } from "../../../components/Overlays";
import { Billboard3D, Panel3D, Shield3D, Stage3D, Text3D, useEnter } from "../../../components/three/Kit3D";
import { cueFrame } from "../timeline";

const ID = "s04-lei";

/** Cena 04 — O anúncio "contemplação garantida" leva um X; "PUBLICIDADE ENGANOSA" em 3D; o escudo do CDC entra e o painel do art. 37 flutua. */
export const S04Lei: React.FC = () => {
  const frame = useCurrentFrame();
  const prometer = cueFrame(ID, "prometer");
  const enganosa = cueFrame(ID, "enganosa");
  const proibida = cueFrame(ID, "proibida");
  const codigo = cueFrame(ID, "codigo");
  const board = useEnter(Math.max(0, prometer - 6));
  const cross = useEnter(enganosa, { damping: 10, stiffness: 260, mass: 0.6 });
  const shield = useEnter(proibida - 4, { damping: 12, stiffness: 160, mass: 0.9 });
  const t = frame / 30;
  const red = frame >= enganosa && frame < proibida;
  return (
    <AbsoluteFill>
      <Stage3D
        orbit={0.14}
        cam={[
          { at: 0, v: { x: 1.6, y: 1.2, z: 9, tx: 0, ty: 0.3, tz: 0 } },
          { at: enganosa, v: { x: -0.6, y: 0.5, z: 7.6, tx: 0, ty: 0.3, tz: 0 } },
          { at: proibida, v: { x: 0.3, y: 0.3, z: 7, tx: 0, ty: 0.3, tz: 0 } },
        ]}
        shake={[{ at: 0, v: 0 }, { at: enganosa, v: 0.8 }, { at: enganosa + 8, v: 0 }, { at: proibida + 4, v: 0.6 }, { at: proibida + 12, v: 0 }]}
        alarm={red ? 1 : 0}
      >
        <Billboard3D position={[0, -0.15 + (1 - board) * -3, -0.8 - shield * 0.6]} rotation={[0, -0.15 + Math.sin(t) * 0.05, 0]} scale={0.95} text="CONTEMPLAÇÃO GARANTIDA!" sub="crédito em 5 dias" cross={cross} />
        <Text3D text="PUBLICIDADE" at={enganosa - 2} exitAt={codigo - 4} position={[0, 2.05, -0.2]} size={0.4} mat="white" />
        <Text3D text="ENGANOSA" at={enganosa + 3} exitAt={codigo - 4} position={[0, 1.5, -0.2]} size={0.5} mat="red" />
        <Panel3D at={codigo} kicker="Código de Defesa do Consumidor" title="Proibida" body="É proibida toda publicidade enganosa." source="Lei nº 8.078/1990, art. 37" position={[0, 1.7, -0.3]} width={2.8} />
        <Shield3D position={[0, -0.3, 1.2 + (1 - shield) * 6]} rotation={[0.05, Math.sin(t * 0.9) * 0.25 + (1 - shield) * 2, 0]} scale={shield * 0.55} label="CDC" />
      </Stage3D>
      <AlertPulse at={enganosa} duration={16} />
    </AbsoluteFill>
  );
};
