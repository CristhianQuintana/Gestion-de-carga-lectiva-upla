/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        background: '#f9f9ff',
        surface: '#f9f9ff',
        'surface-container-lowest': '#ffffff',
        'surface-container-low': '#f1f3ff',
        'surface-container': '#e8edff',
        'surface-container-high': '#e0e8ff',
        'surface-container-highest': '#d7e2ff',
        'on-surface': '#041b3c',
        'on-surface-variant': '#434655',
        primary: '#0037b0',
        'primary-container': '#1d4ed8',
        'on-primary': '#ffffff',
        secondary: '#0058be',
        tertiary: '#27456c',
        'on-tertiary': '#ffffff',
        outline: '#747686',
        'outline-variant': '#c4c5d7',
        error: '#ba1a1a',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      boxShadow: {
        xs: '0 1px 2px rgba(18, 52, 90, 0.06)',
        card: '0 4px 6px -1px rgba(18,52,90,0.06), 0 2px 4px -2px rgba(18,52,90,0.03)',
      },
    },
  },
  plugins: [],
};
