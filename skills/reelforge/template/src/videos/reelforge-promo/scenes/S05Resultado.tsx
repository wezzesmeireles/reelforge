import React from "react";
import { AbsoluteFill } from "remotion";
import { GraphicBackdrop, Particles } from "../../../components/Backgrounds";
import { COLORS } from "../palette";
import { cueFrame } from "../timeline";
import { Chip, PhoneMock } from "../ui";

const ID = "s05-resultado";

/** Cena 05 — Resultado: o reel pronto no celular; formato, plataformas e nichos aparecem em volta. */
export const S05Resultado: React.FC = () => {
  const pronto = cueFrame(ID, "pronto");
  const alta = cueFrame(ID, "alta");
  const reels = cueFrame(ID, "reels");
  const tiktok = cueFrame(ID, "tiktok");
  const shorts = cueFrame(ID, "shorts");
  const qualquer = cueFrame(ID, "qualquer");
  const nicho = cueFrame(ID, "nicho");
  return (
    <AbsoluteFill>
      <GraphicBackdrop accent={COLORS.violet} />
      <Particles count={20} />
      <PhoneMock at={2} top={250} scale={0.95} caption="vídeo pronto pra postar" />
      <Chip at={pronto} text="✓ pronto" x={190} y={330} color={COLORS.green} rotate={-6} />
      <Chip at={alta} text="9:16 · HD" x={880} y={330} rotate={5} size={36} />
      <Chip at={reels} text="Reels" x={180} y={560} color={COLORS.pink} rotate={-4} />
      <Chip at={tiktok} text="TikTok" x={880} y={520} color={COLORS.gold} rotate={4} />
      <Chip at={shorts} text="Shorts" x={880} y={720} color={COLORS.red} rotate={-3} />
      <Chip at={qualquer} text="Finanças" x={180} y={790} color={COLORS.violet} size={36} rotate={3} />
      <Chip at={qualquer + 3} text="Receitas" x={880} y={920} color={COLORS.violet} size={36} rotate={-4} />
      <Chip at={nicho} text="Saúde" x={180} y={1000} color={COLORS.violet} size={36} rotate={-3} />
      <Chip at={nicho + 3} text="Tech" x={880} y={1110} color={COLORS.violet} size={36} rotate={4} />
      <Chip at={nicho + 6} text="Educação" x={200} y={1190} color={COLORS.violet} size={36} rotate={2} />
    </AbsoluteFill>
  );
};
