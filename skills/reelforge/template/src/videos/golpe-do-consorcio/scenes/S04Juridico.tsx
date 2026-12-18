import React from "react";
import { AbsoluteFill } from "remotion";
import { HomeBackdrop, Particles } from "../../../components/Backgrounds";
import { CharacterShot } from "../../../components/CharacterShot";
import { LawCard } from "../../../components/Overlays";
import { EXPR, HAND } from "../../../components/Victim";
import { cueFrame, sceneFrames } from "../timeline";

const ID = "s04-juridico";

/**
 * Cena 04 — Explicação jurídica. Cartões diferenciam a operação legítima
 * (sorteio ou lance, Lei 11.795/2008, art. 22, § 1º) da promessa enganosa
 * (CDC, art. 37), enquanto a pessoa passa de abatida a decidida.
 */
export const S04Juridico: React.FC = () => {
  const { duration } = sceneFrames(ID);
  const promessas = cueFrame(ID, "promessas");
  const publicidade = cueFrame(ID, "publicidade");
  const direitos = cueFrame(ID, "direitos");
  return (
    <AbsoluteFill>
      <HomeBackdrop mood="calm" blur={8} />
      <Particles count={16} />
      <CharacterShot
        faceY={1060}
        width={840}
        duration={duration}
        zoomFrom={1.03}
        zoomTo={1}
        expr={[
          { at: 0, v: EXPR.sad },
          { at: 18, v: EXPR.thinking },
          { at: promessas, v: EXPR.worried },
          { at: publicidade, v: EXPR.curious },
          { at: direitos, v: EXPR.determined },
        ]}
        left={[
          { at: 0, v: HAND.lRest },
          { at: 18, v: HAND.lChin },
          { at: publicidade, v: HAND.lRest },
          { at: direitos, v: HAND.lChest },
        ]}
        right={[
          { at: 0, v: HAND.rRest },
          { at: promessas, v: HAND.rPhone },
          { at: direitos, v: HAND.rRest },
        ]}
        screen={[
          { at: 0, v: "off" },
          { at: promessas, v: "alert" },
          { at: direitos, v: "off" },
        ]}
      />
      <LawCard
        at={4}
        outAt={promessas - 4}
        top={240}
        tone="green"
        icon="check"
        kicker="Consórcio legítimo"
        title="Contemplação por sorteio ou lance"
        body="Segue as regras previstas no contrato do grupo."
        source="Lei nº 11.795/2008, art. 22, § 1º"
      />
      <LawCard
        at={promessas}
        outAt={publicidade - 4}
        top={240}
        tone="red"
        icon="alert"
        kicker="Sinal de alerta"
        title="“Contemplação garantida” em poucos dias"
        body="Desconfie de quem promete data certa para a contemplação."
        source="Analise sempre o contrato antes de pagar"
      />
      <LawCard
        at={publicidade}
        top={240}
        tone="gold"
        icon="book"
        kicker="Código de Defesa do Consumidor"
        title="Art. 37"
        body="“É proibida toda publicidade enganosa ou abusiva.”"
        source="Lei nº 8.078/1990"
      />
    </AbsoluteFill>
  );
};
