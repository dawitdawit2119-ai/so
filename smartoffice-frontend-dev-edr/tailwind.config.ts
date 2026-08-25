// tailwind.config.ts
import type { Config } from "tailwindcss";
import scrollbarHide from "tailwind-scrollbar-hide";

const config: Config = {
  content: ["./src/**/*.{js,jsx,ts,tsx}", "./public/index.html"],

  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "var(--primary)",
          50: "var(--primary-50)",
          100: "var(--primary-100)",
          200: "var(--primary-200)",
          300: "var(--primary-300)",
          400: "var(--primary-400)",
          500: "var(--primary-500)",
          600: "var(--primary-600)",
          700: "var(--primary-700)",
          800: "var(--primary-800)",
          900: "var(--primary-900)",
          950: "var(--primary-950)",
        },
        "primary-foreground": "var(--primary-foreground)",
        secondary: "var(--secondary)",
        "secondary-foreground": "var(--secondary-foreground)",
        destructive: "var(--destructive)",
        "destructive-foreground": "var(--destructive-foreground)",
        muted: "var(--muted)",
        "muted-foreground": "var(--muted-foreground)",
        accent: "var(--accent)",
        "accent-foreground": "var(--accent-foreground)",
        border: "var(--border)",
        ring: "var(--ring)",
        dms: {
          bg: "var(--dms-bg)",
          sidebar: "var(--dms-sidebar)",
          surface: "var(--dms-surface)",
          "surface-secondary": "var(--dms-surface-secondary)",
          hover: "var(--dms-hover)",
          selected: "var(--dms-selected)",
          border: "var(--dms-border)",
          text: "var(--dms-text)",
          "text-strong": "var(--dms-text-strong)",
          "text-secondary": "var(--dms-text-secondary)",
          "text-disabled": "var(--dms-text-disabled)",
          accent: "var(--dms-accent)",
          "accent-hover": "var(--dms-accent-hover)",
          "accent-subtle": "var(--dms-accent-subtle)",
          "accent-border": "var(--dms-accent-border)",
          "accent-foreground": "var(--dms-accent-foreground)",
          ring: "var(--dms-ring)",
          "input-bg": "var(--dms-input-bg)",
        },
      },

      fontFamily: {
        sans: [
          "Inter",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "Helvetica Neue",
          "Arial",
          "Noto Sans",
          "sans-serif",
          "Apple Color Emoji",
          "Segoe UI Emoji",
          "Segoe UI Symbol",
          "Noto Color Emoji",
        ],
      },

      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [scrollbarHide],
};

export default config;
