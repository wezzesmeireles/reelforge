import React from "react";
import { Key } from "../../animations/keyframes";
import { CharacterShot } from "../../components/CharacterShot";
import { Expr, Pt, Screen } from "../../components/Victim";

/** João reagindo na parte de baixo das cenas de infográfico (rosto acima da legenda). */
export const JoaoReaction: React.FC<{
  duration: number;
  expr: Key<Expr>[];
  left: Key<Pt>[];
  right: Key<Pt>[];
  phone?: boolean;
  screen?: Key<Screen>[];
}> = ({ duration, phone = false, ...rig }) => (
  <CharacterShot look="joao" phone={phone} bandage={[{ at: 0, v: 1 }]} faceY={1235} width={560} duration={duration} zoomFrom={1} zoomTo={1.03} {...rig} />
);
