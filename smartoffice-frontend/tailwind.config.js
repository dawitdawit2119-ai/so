/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/**/*.{js,ts,jsx,tsx,mdx}',
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        google: {
          blue: '#1a73e8',
          blueHover: '#1557b0',
          blueBg: '#e8f0fe',
          gray: '#5f6368',
          lightBg: '#f8f9fa',
          border: '#dadce0',
          darkText: '#202124',
          green: '#1e8e3e',
          red: '#d93025',
          yellow: '#f9ab00',
        },
      },
    },
  },
  plugins: [],
};
