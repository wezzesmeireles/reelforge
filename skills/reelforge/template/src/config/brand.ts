/**
 * Identidade visual e assinatura do criador — edite aqui.
 * Os campos entre colchetes são placeholders: preencha com os seus dados reais.
 */
export const VIDEO = { width: 1080, height: 1920, fps: 30 } as const;

export const BRAND = {
  name: "[SEU NOME]",
  handle: "@[seu_perfil]",
  tagline: "[sua área ou slogan]",
};

export const COLORS = {
  navy: "#0B1426",
  navyMid: "#12203A",
  navyLight: "#1C2E52",
  gold: "#C5A572",
  goldLight: "#E6CFA0",
  goldDark: "#8F7446",
  white: "#FFFFFF",
  offWhite: "#EEF1F6",
  red: "#E53935",
  redDark: "#9E1F1C",
  graphite: "#151515",
  green: "#2FBF71",
  chatGreen: "#DCF8C6",
} as const;

/** Área segura para Reels/TikTok (UI da plataforma cobre topo, base e lateral direita). */
export const SAFE = { top: 230, bottom: 400, left: 70, right: 150 } as const;

export const DISCLAIMER = "Conteúdo informativo.";
