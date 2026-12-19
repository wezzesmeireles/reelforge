import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../../animations/motion";
import { GraphicBackdrop, Particles } from "../../../components/Backgrounds";
import { GoldTitle, LawCard } from "../../../components/Overlays";
import { Calendar3D, Gavel, LotteryGlobe, Stage3D, useEnter } from "../../../components/three/Kit3D";
import { cueFrame } from "../timeline";
import { Window } from "../ui";

const ID = "s03-por-que";

/** Cena 03 — Por que é mentira: a contemplação só acontece por sorteio (globo) ou lance (martelo); ninguém garante a data (calendário com "?"). */
export const S03PorQue: React.FC = () => {
  const frame = useCurrentFrame();
  const verdade = cueFrame(ID, "verdade");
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
      <GraphicBackdrop />
      <Particles count={16} />
      <Stage3D
        cam={[
          { at: 0, v: { x: 0, y: 0.8, z: 9, tx: 0, ty: -0.3, tz: 0 } },
          { at: sorteio - 6, v: { x: -0.6, y: 0.4, z: 7.6, tx: -0.4, ty: -0.45, tz: 0 } },
          { at: lance - 6, v: { x: 0.7, y: 0.4, z: 7.6, tx: 0.5, ty: -0.45, tz: 0 } },
          { at: ninguem, v: { x: 0, y: 0.2, z: 7, tx: 0, ty: -0.4, tz: 0 } },
        ]}
      >
        <LotteryGlobe position={[-0.85 - away * 3, -0.45, 0]} scale={globe * 0.72} out={ease(frame, [sorteio + 10, sorteio + 34], [0, 1])} />
        <Gavel position={[0.95 + away * 3, -0.35, 0]} scale={gavel * 0.75} strikeAt={lance + 8} />
        <Calendar3D position={[0, -0.3, 0.4]} rotation={[0.05, (1 - cal) * 4 + Math.sin(frame / 15) * 0.15, 0]} scale={cal * 0.82} label="?" />
      </Stage3D>
      <Window from={2} to={verdade - 2}>
        <GoldTitle at={2} lines={["POR QUE É", "MENTIRA?"]} top={260} size={112} />
      </Window>
      <Window from={contemplacao} to={ninguem - 4}>
        <LawCard at={contemplacao} kicker="LEI DO CONSÓRCIO" title="Sorteio ou lance" body="A contemplação ocorre por sorteio ou por lance, como prevê o contrato." source="Lei nº 11.795/2008, art. 22, §1º" top={240} icon="scales" />
      </Window>
      <GoldTitle at={ninguem} lines={["NINGUÉM GARANTE", "A DATA"]} top={270} size={84} />
    </AbsoluteFill>
  );
};
