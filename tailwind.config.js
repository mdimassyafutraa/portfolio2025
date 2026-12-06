/** @type {import('tailwindcss').Config} */
const v = (name) => `rgb(var(--${name}) / <alpha-value>)`;

export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      // Matches PIN_QUERY in Project.jsx: the pinned horizontal projects layout.
      screens: { pin: { raw: '(min-width: 1024px) and (min-height: 680px)' } },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      colors: {
        bg: v('bg'),
        surface: v('surface'),
        soft: v('soft'),
        ink: v('ink'),
        muted: v('muted'),
        line: v('line'),
        live: v('live'),
      },
      maxWidth: { wrap: '1200px' },
    },
  },
  plugins: [],
};
