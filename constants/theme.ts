const DarkColors = {
  background: "#050507",
  surface: "#0f0f14",
  surfaceLight: "#16161e",
  surfaceElevated: "#1c1c27",
  border: "#1e1e2a",
  borderLight: "#2a2a3c",
  primary: "#8b5cf6",
  primaryLight: "#a78bfa",
  primaryDim: "rgba(139, 92, 246, 0.15)",
  text: "#eeeef0",
  textSecondary: "#8888a0",
  textMuted: "#4a4a64",
  success: "#34d399",
  warning: "#fbbf24",
  error: "#f87171",
  accent: {
    macro: "#FF6B6B",
    workout: "#4ECDC4",
    steps: "#38BDF8",
    water: "#67E8F9",
    skincare: "#FCD34D",
    dsa: "#C084FC",
    study: "#FB923C",
    strava: "#FC4C02",
  },
} as const;

const LightColors = {
  background: "#f5f5f7",
  surface: "#ffffff",
  surfaceLight: "#f0f0f4",
  surfaceElevated: "#ffffff",
  border: "#e2e2ea",
  borderLight: "#d1d1dc",
  primary: "#7c3aed",
  primaryLight: "#8b5cf6",
  primaryDim: "rgba(124, 58, 237, 0.1)",
  text: "#1a1a2e",
  textSecondary: "#6b6b80",
  textMuted: "#9898ac",
  success: "#10b981",
  warning: "#f59e0b",
  error: "#ef4444",
  accent: {
    macro: "#FF6B6B",
    workout: "#4ECDC4",
    steps: "#38BDF8",
    water: "#67E8F9",
    skincare: "#FCD34D",
    dsa: "#C084FC",
    study: "#FB923C",
    strava: "#FC4C02",
  },
} as const;

// Default export for backward compatibility (dark theme)
export const Colors = DarkColors;

export function getColors(theme: "light" | "dark") {
  return theme === "light" ? LightColors : DarkColors;
}

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  "2xl": 48,
} as const;

export const FontSize = {
  xs: 11,
  sm: 13,
  base: 15,
  lg: 17,
  xl: 20,
  "2xl": 24,
  "3xl": 30,
  "4xl": 36,
} as const;

export const BorderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  "2xl": 24,
  full: 9999,
} as const;
