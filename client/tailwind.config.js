/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        label: ['"Bebas Neue"', 'sans-serif'],
        body: ['"DM Sans"', 'system-ui', 'sans-serif'],
        mono: ['"DM Mono"', 'monospace'],
      },
      colors: {
        obsidian: '#080809',
        surface: '#0f0f12',
        panel: '#141418',
        border: '#1e1e26',
        muted: '#3a3a45',
        tier: {
          s: '#FFD700',
          a: '#E5E4E2',
          b: '#CD7F32',
          c: '#4FC3F7',
          d: '#FF7043',
          f: '#546E7A',
        },
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
      },
    },
  },
  plugins: [],
};
