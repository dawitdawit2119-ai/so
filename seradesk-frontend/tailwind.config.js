/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-roboto)', 'Roboto', 'Helvetica', 'Arial', 'sans-serif'],
      },
      colors: {
        // Material teal — the product's primary color.
        primary: {
          50: '#e0f2f1',
          100: '#b2dfdb',
          200: '#80cbc4',
          300: '#4db6ac',
          400: '#26a69a',
          500: '#009688',
          600: '#00897b',
          700: '#00796b',
          800: '#00695c',
          900: '#004d40',
        },
        // Google neutral system.
        surface: '#f8f9fa',
        outline: '#dadce0',
        ink: {
          DEFAULT: '#202124',
          soft: '#5f6368',
        },
        gred: '#d93025',
        ggreen: '#1e8e3e',
        gyellow: '#f9ab00',
      },
      boxShadow: {
        card: '0 1px 2px 0 rgba(60,64,67,.1), 0 1px 3px 1px rgba(60,64,67,.08)',
        raised: '0 1px 3px 0 rgba(60,64,67,.2), 0 4px 8px 3px rgba(60,64,67,.1)',
      },
    },
  },
  plugins: [],
};
