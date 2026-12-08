/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#F6F1E7',
        ivory: '#FFFDF8',
        ledger: '#EFE8DA',
        ink: '#1A1916',
        muted: '#5E5A52',
        rule: '#D9D0C1',
        forest: {
          DEFAULT: '#14532D',
          hover: '#0F3D21',
          soft: '#E7F0EA',
        },
        turmeric: {
          DEFAULT: '#D97706',
          ink: '#92400E',
          light: '#FDE68A',
          soft: '#FEF3C7',
        },
      },
      fontFamily: {
        display: ['"Fraunces"', 'Georgia', 'serif'],
        sans: ['"DM Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        hard: '2px 2px 0px #1A1916',
        'hard-sm': '1.5px 1.5px 0px #1A1916',
      },
    },
  },
  plugins: [],
}
