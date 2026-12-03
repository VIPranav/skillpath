/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Inter"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['"Inter"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        brand: {
          // The original token names are kept for compatibility across the app,
          // but now resolve to a calm ink + emerald palette.
          navy: '#18181b',
          'navy-dark': '#09090b',
          'navy-light': '#3f3f46',
          ink: '#18181b',
          'ink-soft': '#3f3f46',
          amber: '#d97706',
          'amber-dark': '#b45309',
          teal: '#047857',
          'teal-dark': '#065f46',
          green: '#059669',
          gold: '#d97706',
          purple: '#52525b',
          slate: '#71717a',
          'slate-light': '#a1a1aa',
          success: '#059669',
          danger: '#dc2626',
          'danger-dark': '#b91c1c',
          red: '#dc2626',
          'red-dark': '#b91c1c',
        },
        surface: {
          light: '#FFFFFF',
          muted: '#F7F6F3',
          border: '#E7E5E4',
          dark: '#18181B',
          'dark-card': '#27272A',
          'dark-border': '#3F3F46',
        },
        accent: {
          DEFAULT: '#047857',
          soft: '#ECFDF5',
          strong: '#065F46',
        },
      },
      borderRadius: {
        '2xl': '0.75rem',
        '3xl': '1rem',
        '4xl': '1.25rem',
      },
      boxShadow: {
        soft: '0 1px 2px 0 rgba(24, 24, 27, 0.04)',
        'chunky-navy': '0 1px 2px 0 rgba(24, 24, 27, 0.08)',
        'chunky-navy-light': '0 1px 2px 0 rgba(24, 24, 27, 0.08)',
        'chunky-amber': '0 1px 2px 0 rgba(24, 24, 27, 0.08)',
        'chunky-teal': '0 1px 2px 0 rgba(24, 24, 27, 0.08)',
        'chunky-success': '0 1px 2px 0 rgba(24, 24, 27, 0.08)',
        'chunky-danger': '0 1px 2px 0 rgba(24, 24, 27, 0.08)',
        'chunky-slate': '0 1px 2px 0 rgba(24, 24, 27, 0.06)',
        'chunky-gray': '0 1px 2px 0 rgba(24, 24, 27, 0.06)',
        'chunky-dark': '0 1px 2px 0 rgba(0, 0, 0, 0.4)',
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
        'fade-in': {
          from: { opacity: 0 },
          to: { opacity: 1 },
        },
        'fade-in-up': {
          from: { opacity: 0, transform: 'translateY(8px)' },
          to: { opacity: 1, transform: 'translateY(0)' },
        },
      },
      animation: {
        shake: 'shake 0.4s ease-in-out',
        float: 'float 3s ease-in-out infinite',
        'fade-in': 'fade-in 0.4s ease-out both',
        'fade-in-up': 'fade-in-up 0.5s ease-out both',
      },
    },
  },
  plugins: [],
};
