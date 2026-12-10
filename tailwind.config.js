/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        crimson: {
          50: '#FEF2F2',
          100: '#FEE2E2',
          200: '#FECACA',
          300: '#FCA5A5',
          400: '#F87171',
          500: '#EF4444',
          600: '#DC2626',
          700: '#B91C1C',
          800: '#991B1B',
          900: '#7F1D1D',
          950: '#450A0A',
        },
        luxury: {
          dark: '#070709',
          surface: '#101014',
          card: '#16161C',
          border: '#27272F',
          accent: '#DC2626',
          glow: '#E11D48',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        serif: ['Playfair Display', 'Georgia', 'serif'],
      },
      boxShadow: {
        'luxury': '0 10px 30px -5px rgba(220, 38, 38, 0.22)',
        'luxury-lg': '0 20px 50px -10px rgba(220, 38, 38, 0.35)',
        'obsidian': '0 20px 50px -12px rgba(0, 0, 0, 0.85)',
      },
    },
  },
  plugins: [],
};
