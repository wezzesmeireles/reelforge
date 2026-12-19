import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { GraphicBackdrop, Particles } from "../../../components/Backgrounds";
import { AlertPulse, GoldTitle, LawCard } from "../../../components/Overlays";
import { Billboard3D, Shield3D, Stage3D, useEnter } from "../../../components/three/Kit3D";
import { COLORS } from "../../../config/brand";
import { cueFrame } from "../timeline";
import { Window } from "../ui";

const ID = "s04-lei";

/** Cena 04 — O que diz a lei: o anúncio "contemplação garantida" leva um X; o escudo do CDC entra na frente. */
export const S04Lei: React.FC = () => {
  const frame = useCurrentFrame();
  const prometer = cueFrame(ID, "prometer");
  const publicidade = cueFrame(ID, "publicidade");
  const enganosa = cueFrame(ID, "enganosa");
  const proibida = cueFrame(ID, "proibida");
  const codigo = cueFrame(ID, "codigo");
  const board = useEnter(Math.max(0, prometer - 6));
  const cross = useEnter(enganosa, { damping: 10, stiffness: 260, mass: 0.6 });
  const shield = useEnter(proibida - 4, { damping: 12, stiffness: 160, mass: 0.9 });
  const t = frame / 30;
  return (
    <AbsoluteFill>
      <GraphicBackdrop accent={frame >= enganosa && frame < proibida ? COLORS.red : COLORS.gold} />
      <Particles count={16} />
      <Stage3D
        cam={[
          { at: 0, v: { x: 0.8, y: 0.6, z: 9, tx: 0, ty: -0.3, tz: 0 } },
          { at: publicidade, v: { x: -0.4, y: 0.3, z: 7.4, tx: 0, ty: -0.35, tz: 0 } },
          { at: proibida, v: { x: 0, y: 0.2, z: 6.8, tx: 0, ty: -0.45, tz: 0 } },
        ]}
        shake={[{ at: 0, v: 0 }, { at: enganosa, v: 0.8 }, { at: enganosa + 8, v: 0 }, { at: proibida + 4, v: 0.6 }, { at: proibida + 12, v: 0 }]}
        alarm={frame >= enganosa && frame < proibida ? 1 : 0}
      >
        <Billboard3D position={[0, -0.2 + (1 - board) * -3, -0.6 - shield * 0.6]} rotation={[0, -0.15 + Math.sin(t) * 0.05, 0]} scale={0.95} text="CONTEMPLAÇÃO GARANTIDA!" sub="crédito em 5 dias" cross={cross} />
        <Shield3D position={[0, -0.35, 1.2 + (1 - shield) * 6]} rotation={[0.05, Math.sin(t * 0.9) * 0.2 + (1 - shield) * 2, 0]} scale={shield * 0.55} label="CDC" />
      </Stage3D>
      <Window from={enganosa} to={codigo - 4}>
        <GoldTitle at={enganosa} lines={["PUBLICIDADE", "ENGANOSA"]} top={260} size={100} />
      </Window>
      <LawCard at={codigo} kicker="CÓDIGO DE DEFESA DO CONSUMIDOR" title="Proibida" body="É proibida toda publicidade enganosa." source="Lei nº 8.078/1990, art. 37" top={240} tone="gold" icon="scales" />
      <AlertPulse at={enganosa} duration={16} />
    </AbsoluteFill>
  );
};
