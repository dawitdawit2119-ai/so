import React, { createContext, useContext, useMemo } from "react";
import { useDarkMode } from "@/shared/hooks/useDarkMode";
import { dmsCn } from "@/DMS/theme/dms-classnames";

type DmsThemeCtx = {
  isDarkMode: boolean;
  toggleDarkMode: () => void;
  classes: {
    pageBg: string;
    sidebar: string;
    panel: string;
    panelBorder: string;
    surface: string;
    surfaceSecondary: string;
    text: string;
    textStrong: string;
    textMuted: string;
    textDisabled: string;
    hover: string;
    activeBg: string;
    activeText: string;
    activeIndicator: string;
    badgeBg: string;
    badgeText: string;
    divider: string;
    subtleBg: string;
    accent: string;
    accentBg: string;
    accentBorder: string;
    input: string;
    ringAccent: string;
  };
};

const DmsThemeContext = createContext<DmsThemeCtx | null>(null);

export function useDmsTheme() {
  const ctx = useContext(DmsThemeContext);
  if (!ctx) {
    throw new Error("useDmsTheme must be used inside <DmsThemeProvider />");
  }
  return ctx;
}

export function DmsThemeProvider({ children }: { children: React.ReactNode }) {
  const { isDarkMode, toggleDarkMode } = useDarkMode();

  const classes = useMemo(
    () => ({
      pageBg: dmsCn.pageBg,
      sidebar: dmsCn.sidebar,
      panel: dmsCn.panel,
      panelBorder: `border ${dmsCn.border}`,
      surface: dmsCn.surface,
      surfaceSecondary: dmsCn.surfaceSecondary,
      text: dmsCn.text,
      textStrong: dmsCn.textStrong,
      textMuted: dmsCn.textSecondary,
      textDisabled: dmsCn.textDisabled,
      hover: dmsCn.hover,
      activeBg: dmsCn.selected,
      activeText: dmsCn.accent,
      activeIndicator: "before:bg-dms-accent",
      badgeBg: dmsCn.surfaceSecondary,
      badgeText: dmsCn.textSecondary,
      divider: dmsCn.divider,
      subtleBg: dmsCn.surfaceSecondary,
      accent: dmsCn.accent,
      accentBg: dmsCn.accentBg,
      accentBorder: dmsCn.accentBorder,
      input: dmsCn.input,
      ringAccent: dmsCn.ringAccent,
    }),
    [],
  );

  const value: DmsThemeCtx = useMemo(
    () => ({
      isDarkMode,
      toggleDarkMode,
      classes,
    }),
    [isDarkMode, toggleDarkMode, classes],
  );

  return (
    <DmsThemeContext.Provider value={value}>
      <div className="dms-theme min-h-full bg-dms-bg text-dms-text">
        {children}
      </div>
    </DmsThemeContext.Provider>
  );
}
