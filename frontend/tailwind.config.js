/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        heading: ['"Space Grotesk"', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        pulse: {
          bg: '#0B0F0E',
          surface: '#121A17',
          card: '#19231F',
          border: '#29362F',
          neon: '#B6F23A',
          neonSecondary: '#78D64B',
          highlight: '#D9FF75',
          text: '#F4F7F2',
          textSecondary: '#A1ADA5',
          textMuted: '#69766E',
          success: '#38C982',
          warning: '#FFB547',
          error: '#F05252',
        },
      },
    },
  },
  plugins: [],
};
