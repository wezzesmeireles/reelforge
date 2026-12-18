/**
 * Registro dos vídeos. Cada vídeo vive em src/videos/<slug>/ e registra:
 *   <slug>          → o vídeo (1080×1920, 30 fps)
 *   <slug>-thumb    → a capa vertical
 */
import React from "react";
import { Composition, Still } from "remotion";
import { VIDEO } from "./config/brand";
import { AuxilioDoenca } from "./videos/auxilio-doenca/Video";
import { Thumbnail as AuxilioThumb } from "./videos/auxilio-doenca/Thumbnail";
import { TOTAL_FRAMES as AUXILIO_FRAMES } from "./videos/auxilio-doenca/timeline";
import { GolpeDoConsorcio } from "./videos/golpe-do-consorcio/Video";
import { Thumbnail as GolpeThumb } from "./videos/golpe-do-consorcio/Thumbnail";
import { TOTAL_FRAMES as GOLPE_FRAMES } from "./videos/golpe-do-consorcio/timeline";

const V = { fps: VIDEO.fps, width: VIDEO.width, height: VIDEO.height };

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="golpe-do-consorcio" component={GolpeDoConsorcio} durationInFrames={GOLPE_FRAMES} {...V} defaultProps={{ showCaptions: true }} />
    <Still id="golpe-do-consorcio-thumb" component={GolpeThumb} width={V.width} height={V.height} />
    <Composition id="auxilio-doenca" component={AuxilioDoenca} durationInFrames={AUXILIO_FRAMES} {...V} defaultProps={{ showCaptions: true }} />
    <Still id="auxilio-doenca-thumb" component={AuxilioThumb} width={V.width} height={V.height} />
  </>
);
