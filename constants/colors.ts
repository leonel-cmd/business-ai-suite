const COLORS = {
  bgPrimary: "#050810",
  bgSurface: "#0D1117",
  bgCard: "#111827",
  bgCardBorder: "rgba(255,255,255,0.06)",
  accent: "#00D4AA",
  accentDim: "rgba(0,212,170,0.15)",
  accentGlow: "rgba(0,212,170,0.3)",
  purple: "#6C63FF",
  purpleDim: "rgba(108,99,255,0.15)",
  purpleGlow: "rgba(108,99,255,0.3)",
  coral: "#FF6B6B",
  coralDim: "rgba(255,107,107,0.15)",
  gold: "#F5A623",
  goldDim: "rgba(245,166,35,0.15)",
  textPrimary: "#E8EAF0",
  textSecondary: "#5A6478",
  textMuted: "#3A4458",
  white: "#FFFFFF",
  transparent: "transparent",

  tint: "#00D4AA",
  tabIconDefault: "#3A4458",
  tabIconSelected: "#00D4AA",
};

export default {
  light: COLORS,
  dark: COLORS,
  ...COLORS,
};
