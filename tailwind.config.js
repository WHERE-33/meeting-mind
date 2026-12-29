/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'Plus Jakarta Sans', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        lavender: {
          50: '#f6f5ff',
          100: '#eeecff',
          200: '#dedbff',
          300: '#c5beff',
          400: '#a596ff',
          500: '#8468ff',
          600: '#6e45f7',
          700: '#5e32e3',
          800: '#4e2abf',
          900: '#41249c',
        },
      },
      boxShadow: {
        soft: '0 2px 14px -3px rgba(79, 70, 229, 0.08), 0 4px 6px -4px rgba(15, 23, 42, 0.04)',
        card: '0 1px 3px rgba(15, 23, 42, 0.04), 0 10px 24px -8px rgba(99, 102, 241, 0.08)',
      },
    },
  },
  plugins: [],
};
