/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Nunito"', '"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        display: ['"Fredoka"', '"Nunito"', 'system-ui', 'sans-serif'],
      },
      colors: {
        brand: {
          navy: '#1e3a5f',
          'navy-dark': '#0f2744',
          'navy-light': '#2d4a6f',
          amber: '#f59e0b',
          'amber-dark': '#d97706',
          teal: '#06b6d4',
          'teal-dark': '#0891b2',
          slate: '#64748b',
          'slate-light': '#94a3b8',
          success: '#10b981',
          danger: '#ef4444',
          'danger-dark': '#dc2626',
        },
        surface: {
          light: '#FFFFFF',
          muted: '#F8FAFC',
          border: '#E2E8F0',
          dark: '#0F172A',
          'dark-card': '#1E293B',
          'dark-border': '#334155',
        },
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
        '4xl': '2rem',
      },
      boxShadow: {
        'chunky-navy': '0 4px 0 0 #0f2744',
        'chunky-navy-light': '0 4px 0 0 #2d4a6f',
        'chunky-amber': '0 4px 0 0 #d97706',
        'chunky-teal': '0 4px 0 0 #0891b2',
        'chunky-success': '0 4px 0 0 #059669',
        'chunky-danger': '0 4px 0 0 #dc2626',
        'chunky-slate': '0 4px 0 0 #94a3b8',
        'chunky-gray': '0 4px 0 0 #D4D4D4',
        'chunky-dark': '0 4px 0 0 #0f172a',
      },
      keyframes: {
        shake: {
          '0%, 100%': { transform: 'translateX(0)' },
          '20%': { transform: 'translateX(-8px)' },
          '40%': { transform: 'translateX(8px)' },
          '60%': { transform: 'translateX(-6px)' },
          '80%': { transform: 'translateX(6px)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-6px)' },
        },
      },
      animation: {
        shake: 'shake 0.4s ease-in-out',
        float: 'float 3s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
