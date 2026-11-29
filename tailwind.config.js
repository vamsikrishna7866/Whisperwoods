/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        forest: {
          50: '#f0f7f4',
          100: '#dbede4',
          200: '#b9dcca',
          300: '#8cc1a8',
          400: '#5fa084',
          500: '#3d8466',
          600: '#2d6a51',
          700: '#245542',
          800: '#1f4436',
          900: '#1a382d',
          950: '#0d2018',
        },
        amber: {
          50: '#fffaeb',
          100: '#fff1c6',
          200: '#ffe188',
          300: '#ffca4a',
          400: '#ffb01f',
          500: '#f99007',
          600: '#dd6a02',
          700: '#b74a06',
          800: '#94390c',
          900: '#7a300d',
        },
        cream: {
          50: '#fdfbf7',
          100: '#faf4ea',
          200: '#f4e8d3',
          300: '#ebd6b0',
        },
        bark: {
          700: '#3d2e1f',
          800: '#2a1f15',
          900: '#1a130c',
        },
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Nunito"', 'system-ui', 'sans-serif'],
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-out',
        'slide-up': 'slideUp 0.4s ease-out',
        'pulse-slow': 'pulse 3s ease-in-out infinite',
        'wave': 'wave 1.2s ease-in-out infinite',
        'float': 'float 4s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        wave: {
          '0%, 100%': { transform: 'scaleY(0.4)' },
          '50%': { transform: 'scaleY(1)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
      },
    },
  },
  plugins: [],
};
