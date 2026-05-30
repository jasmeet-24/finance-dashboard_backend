/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: '#6366f1', hover: '#4f46e5', light: '#e0e7ff' },
        success: { DEFAULT: '#22c55e', light: '#dcfce7' },
        danger: { DEFAULT: '#ef4444', light: '#fee2e2' },
        warning: { DEFAULT: '#f59e0b', light: '#fef3c7' },
        surface: {
          light: '#ffffff',
          muted: '#f8fafc',
          subtle: '#f1f5f9',
          dark: '#0f172a',
          raised: '#1e293b',
          edge: '#334155',
        },
      },
      fontFamily: { sans: ['Inter', 'sans-serif'] },
      boxShadow: {
        soft: '0 10px 30px rgba(15, 23, 42, 0.08)',
      },
    },
  },
  plugins: [],
};
