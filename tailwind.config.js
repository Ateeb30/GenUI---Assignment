/** @type {import('tailwindcss').Config} */
const v = (name) => `rgb(var(--${name}) / <alpha-value>)`;
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: v('brand'),
        brandDark: v('brand-dark'),
        accent: v('accent'),
        page: v('page'),
        surface: v('surface'),
        ink: v('ink'),
        muted: v('muted'),
        line: v('line'),
      },
      maxWidth: { site: '1280px' },
    },
  },
  plugins: [],
};
