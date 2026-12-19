import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../../animations/motion";
import { Calendar3D, Gavel, LotteryGlobe, Panel3D, Stage3D, Text3D, useEnter } from "../../../components/three/Kit3D";
import { cueFrame } from "../timeline";

const ID = "s03-por-que";

/** Cena 03 — "POR QUE É MENTIRA?" em 3D; painel da lei flutuando; globo do sorteio, martelo do lance e calendário "?". */
export const S03PorQue: React.FC = () => {
  const frame = useCurrentFrame();
  const contemplacao = cueFrame(ID, "contemplacao");
  const sorteio = cueFrame(ID, "sorteio");
  const lance = cueFrame(ID, "lance");
  const ninguem = cueFrame(ID, "ninguem");
  const globe = useEnter(sorteio - 8);
  const gavel = useEnter(lance - 10);
  const cal = useEnter(ninguem - 4);
  const away = ease(frame, [ninguem - 6, ninguem + 10], [0, 1]);
  return (
    <AbsoluteFill>
      <Stage3D
        orbit={0.14}
        cam={[
          { at: 0, v: { x: 0, y: 1.2, z: 8.6, tx: 0, ty: 0.4, tz: 0 } },
          { at: contemplacao, v: { x: -0.4, y: 0.8, z: 8, tx: 0, ty: 0.35, tz: 0 } },
          { at: sorteio - 6, v: { x: -1.2, y: 0.5, z: 7.4, tx: -0.3, ty: 0.25, tz: 0 } },
          { at: lance - 6, v: { x: 1.3, y: 0.5, z: 7.4, tx: 0.4, ty: 0.25, tz: 0 } },
          { at: ninguem, v: { x: 0, y: 0.3, z: 7, tx: 0, ty: 0.3, tz: 0 } },
        ]}
      >
        <Text3D text="POR QUE É" at={2} exitAt={contemplacao - 4} position={[0, 2.0, -0.4]} size={0.44} mat="white" />
        <Text3D text="MENTIRA?" at={8} exitAt={contemplacao - 4} position={[0, 1.4, -0.4]} size={0.56} mat="red" />
        <Panel3D at={contemplacao} exitAt={ninguem - 6} kicker="Lei do Consórcio" title="Sorteio ou lance" body="A contemplação ocorre por sorteio ou por lance, como prevê o contrato." source="Lei nº 11.795/2008, art. 22, §1º" position={[0, 1.65, -0.5]} rotation={[0.05, 0, 0]} width={2.8} />
        <LotteryGlobe position={[-0.85 - away * 3, -0.45, 0.2]} scale={globe * 0.72} out={ease(frame, [sorteio + 10, sorteio + 34], [0, 1])} />
        <Gavel position={[0.95 + away * 3, -0.35, 0.2]} scale={gavel * 0.75} strikeAt={lance + 8} />
        <Text3D text="NINGUÉM GARANTE" at={ninguem} position={[0, 2.0, -0.4]} size={0.34} mat="white" />
        <Text3D text="A DATA" at={ninguem + 6} position={[0, 1.45, -0.4]} size={0.5} mat="gold" />
        <Calendar3D position={[0, -0.2, 0.4]} rotation={[0.05, (1 - cal) * 4 + Math.sin(frame / 15) * 0.15, 0]} scale={cal * 0.8} label="?" />
      </Stage3D>
    </AbsoluteFill>
  );
};
