import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        ag: {
          bg: '#181818',
          surface: '#252526',
          border: '#3c3c3c',
          accent: '#8ab4f8',
          accentHover: '#aecbfa',
          success: '#81c995',
          warning: '#fde293',
          error: '#f28b82',
          text: '#cccccc',
          textMuted: '#858585',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"Fira Code"', 'Consolas', 'monospace'],
      },
      animation: {
        'pulse-ring': 'pulse-ring 2s infinite',
        'fade-in': 'fade-in 0.2s ease-out',
        'slide-up': 'slide-up 0.3s ease-out',
      },
      keyframes: {
        'pulse-ring': {
          '0%': {
            transform: 'scale(0.8)',
            boxShadow: '0 0 0 0 rgba(138, 180, 248, 0.7)',
          },
          '70%': {
            transform: 'scale(1)',
            boxShadow: '0 0 0 6px rgba(138, 180, 248, 0)',
          },
          '100%': {
            transform: 'scale(0.8)',
            boxShadow: '0 0 0 0 rgba(138, 180, 248, 0)',
          },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'slide-up': {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
} satisfies Config;
