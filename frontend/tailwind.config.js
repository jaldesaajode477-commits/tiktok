/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#7C3AED',
          dark: '#5B21B6',
          light: '#8B5CF6',
        },
        secondary: '#EC4899',
        accent: '#10B981',
        background: '#0F0F1A',
        surface: {
          DEFAULT: '#1A1A2E',
          light: '#252542',
        },
        border: '#334155',
      },
      fontFamily: {
        heading: ['Plus Jakarta Sans', 'sans-serif'],
        body: ['DM Sans', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
