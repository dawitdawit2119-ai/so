/**
 * Semantic Tailwind class bundles for DMS components.
 * Uses CSS variables from dms-theme.css — no dark: variants needed.
 */

export const dmsCn = {
  pageBg: "bg-dms-bg",
  sidebar: "bg-dms-sidebar",
  surface: "bg-dms-surface",
  surfaceSecondary: "bg-dms-surface-secondary",
  hover: "hover:bg-dms-hover",
  hoverBg: "bg-dms-hover",
  selected: "bg-dms-selected",
  border: "border-dms-border",
  borderT: "border-t border-dms-border",
  borderB: "border-b border-dms-border",
  text: "text-dms-text",
  textStrong: "text-dms-text-strong",
  textSecondary: "text-dms-text-secondary",
  textDisabled: "text-dms-text-disabled",
  accent: "text-dms-accent",
  accentBg: "bg-dms-accent",
  accentHover: "hover:bg-dms-accent-hover",
  accentSubtle: "bg-dms-accent-subtle",
  accentBorder: "border-dms-accent-border",
  accentForeground: "text-dms-accent-foreground",
  ringAccent: "ring-dms-ring focus-visible:ring-dms-ring",
  input:
    "bg-dms-input-bg border-dms-border text-dms-text placeholder:text-dms-text-disabled focus-visible:ring-dms-ring",
  panel: "bg-dms-surface border border-dms-border",
  divider: "border-dms-border",
} as const;

export type DmsClassnames = typeof dmsCn;
