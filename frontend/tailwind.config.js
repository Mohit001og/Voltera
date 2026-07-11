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
        }
      },
      fontFamily: {
        sans: ['Manrope', 'sans-serif'],
        display: ['Outfit', 'sans-serif'],
      },
      boxShadow: {
        'glass': '0 8px 32px 0 rgba(31, 38, 135, 0.37)',
        'glass-light': '0 8px 32px 0 rgba(0, 0, 0, 0.08)',
      }
    },
  },
  plugins: [],
}
