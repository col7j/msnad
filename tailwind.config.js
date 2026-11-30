/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['Thmanyah Sans', 'system-ui', 'sans-serif'] },
      colors: {
        blue: { 100: '#C3CFF9', 300: '#879DF2', 500: '#6984ED', 700: '#4461D7', 900: '#313E9C' },
        ink: { 200: '#737492', 500: '#494E6B', 700: '#373753', 900: '#1D1D39', 950: '#0B0E1F' },
        violet: { 100: '#D5C9FB', 300: '#A98DFE', 500: '#895EF6', 700: '#6338E0', 900: '#433278' },
        magenta: { 100: '#F6CBE7', 300: '#FF97DA', 500: '#FD22B0', 900: '#88145F' },
        cyan: { 100: '#B9F4F2', 300: '#80EBF1', 500: '#20CBDD', 700: '#0292A7', 900: '#025C6E' },
        green: { 100: '#B9F8DD', 300: '#85F0B8', 500: '#7AE3AA', 700: '#59C895', 900: '#508D7B' },
        yellow: { 100: '#FFEAB5', 300: '#FFD569', 500: '#FFC63B', 700: '#FFB520', 900: '#CE8C4F' },
        orange: { 100: '#FFCFB8', 300: '#FD9D73', 500: '#FF7640', 700: '#F45722', 900: '#AA251C' },
        red: { 100: '#FBA7BF', 300: '#FF7F98', 500: '#F03063', 700: '#C00839', 900: '#8D0217' },
        n: { 50: '#F9FAFC', 100: '#F6F7FB', 200: '#E7EAF1', 300: '#D6DFE8', 400: '#C4CAD8', 500: '#A6ACC4' },
      },
      borderRadius: { xl: '16px', '2xl': '20px', '3xl': '24px' },
      boxShadow: {
        card: '0 1px 2px rgba(29,29,57,.04), 0 6px 24px -8px rgba(29,29,57,.08)',
        lift: '0 2px 4px rgba(29,29,57,.05), 0 18px 40px -12px rgba(68,97,215,.22)',
      },
    },
  },
  plugins: [],
};
