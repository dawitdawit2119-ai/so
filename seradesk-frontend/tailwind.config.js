/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-inter)', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        // Vivid modern teal.
        primary: {
          50: '#f0fdfa',
          100: '#ccfbf1',
          200: '#99f6e4',
          300: '#5eead4',
          400: '#2dd4bf',
          500: '#14b8a6',
          600: '#0d9488',
          700: '#0f766e',
          800: '#115e59',
          900: '#134e4a',
        },
        surface: '#f8fafc',
        outline: '#e2e8f0',
        sidebar: '#0b1220',
        ink: {
          DEFAULT: '#0f172a',
          soft: '#64748b',
        },
        gred: '#e11d48',
        ggreen: '#059669',
      },
      boxShadow: {
        card: '0 1px 2px rgba(15,23,42,.04), 0 1px 3px rgba(15,23,42,.06)',
        raised: '0 10px 30px -5px rgba(15,23,42,.15), 0 4px 10px -4px rgba(15,23,42,.1)',
        glow: '0 0 0 3px rgba(20,184,166,.18)',
      },
    },
  },
  plugins: [],
};
