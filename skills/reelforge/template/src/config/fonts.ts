import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadManrope } from "@remotion/google-fonts/Manrope";
import { loadFont as loadMontserrat } from "@remotion/google-fonts/Montserrat";

const montserrat = loadMontserrat("normal", { weights: ["600", "700", "800", "900"], subsets: ["latin", "latin-ext"] });
const inter = loadInter("normal", { weights: ["500", "600", "700", "800", "900"], subsets: ["latin", "latin-ext"] });
const manrope = loadManrope("normal", { weights: ["500", "600", "700", "800"], subsets: ["latin", "latin-ext"] });

export const FONTS = {
  display: montserrat.fontFamily,
  caption: inter.fontFamily,
  body: manrope.fontFamily,
};
