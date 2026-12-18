import { createTimeline } from "../../lib/timeline";
import raw from "./timeline.json";

export const TL = createTimeline(raw);
export const { TIMELINE, TOTAL_FRAMES, scene, wordAt, cueFrame, absFrame, sceneFrames } = TL;
export { sec } from "../../lib/timeline";
