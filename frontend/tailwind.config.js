/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f0fbf7',
          100: '#dcf6eb',
          200: '#bcecdc',
          300: '#8cddc5',
          400: '#56c5a8',
          500: '#34a88c', // Emerald / Charge Green
          600: '#258770',
          700: '#206c5b',
          800: '#1d574a',
          900: '#1a483e',
          950: '#0e2b26',
        },
        electric: {
          50: '#f0f7ff',
          100: '#e0effe',
          200: '#bbdffd',
          300: '#7fc4fc',
          400: '#3ba4f9',
          500: '#1085eb', // Electric Blue
          600: '#0267c7',
          700: '#0352a1',
          800: '#074685',
          900: '#0c3c6e',
          950: '#08264a',
        },
        dark: {
          50: '#f6f6f7',
          100: '#eef0f2',
          200: '#d7dbe0',
          300: '#b2bbc4',
          400: '#8794a3',
          500: '#677587',
          600: '#515e70',
          700: '#434c5b',
          800: '#39404c',
          900: '#1e232b', // Background dark
          950: '#0f1115', // Base pitch dark
        },
        // ── Stitch / Voltera Kinetic System tokens ─────────────────────────
        ev: {
          primary:       '#00f0ff', // Electric Cyan — active states, charging
          lime:          '#c3f400', // Cyber Lime — "Go" states, efficient range
          'lime-dim':    '#abd600',
          surface:       '#131314', // Page background
          'surface-dim': '#131314',
          'surface-low': '#1c1b1c',
          'surface-mid': '#201f20', // Default card
          'surface-high':'#2a2a2b', // Elevated card
          'surface-top': '#353436', // Top-most container
          'surface-bright':'#3a393a',
          'surface-lowest':'#0e0e0f',
          text:          '#e5e2e3', // on-surface
          'text-muted':  '#b9cacb', // on-surface-variant
          outline:       '#849495',
          'outline-dim': '#3b494b',
          error:         '#ffb4ab',
          'error-bg':    '#93000a',
          'on-primary':  '#00363a',
          'on-lime':     '#283500',
        },
      },
      fontFamily: {
        sans: ['Manrope', 'sans-serif'],
        display: ['Outfit', 'sans-serif'],
        inter: ['Inter', 'sans-serif'],   // Stitch headline / body
        geist: ['Geist', 'monospace'],    // Stitch label-caps / data-mono
      },
      boxShadow: {
        'glass': '0 8px 32px 0 rgba(31, 38, 135, 0.37)',
        'glass-light': '0 8px 32px 0 rgba(0, 0, 0, 0.08)',
      }
    },
  },
  plugins: [],
}
