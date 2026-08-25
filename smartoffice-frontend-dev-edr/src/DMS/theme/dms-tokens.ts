/** Google Drive–inspired DMS palette — single source of truth for raw hex values (charts, SVG, JS). */

export const DMS_ACCENT = "#8AB4F8";

export const DMS_LIGHT = {
  bg: "#FAF9F8",
  sidebar: "#FFFFFF",
  surface: "#FFFFFF",
  surfaceSecondary: "#F3F2F1",
  hover: "#F3F2F1",
  selected: "#E8F0FE",
  border: "#EDEBE9",
  text: "#201F1E",
  textStrong: "#323130",
  textSecondary: "#605E5C",
  textDisabled: "#A19F9D",
  accent: DMS_ACCENT,
  accentHover: "#669DF6",
  accentSubtle: "#E8F0FE",
  accentBorder: "#C2D7F9",
  accentForeground: "#174EA6",
  inputBg: "#FFFFFF",
} as const;

export const DMS_DARK = {
  bg: "#202124",
  sidebar: "#292A2D",
  surface: "#2D2E30",
  surfaceSecondary: "#2D2E30",
  hover: "#3C4043",
  selected: "#3B4452",
  border: "#3C4043",
  text: "#E8EAED",
  textStrong: "#E8EAED",
  textSecondary: "#BDC1C6",
  textDisabled: "#9AA0A6",
  accent: DMS_ACCENT,
  accentHover: "#AECBFA",
  accentSubtle: "#3B4452",
  accentBorder: "#3C4043",
  accentForeground: "#202124",
  inputBg: "#2D2E30",
} as const;
