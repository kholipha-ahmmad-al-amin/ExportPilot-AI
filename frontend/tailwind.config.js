/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    screens: {
      'sm': '480px',        // large phones
      'md': '768px',        // tablet tier begins (0-767 = mobile)
      'lg': '1024px',       // laptop tier begins (768-1023 = tablet)
      'xl': '1280px',
      '2xl': '1601px',      // desktop command-center tier begins (1025-1600 = laptop)
    },
    extend: {
      colors: {
        slate: {
          950: '#0A1612',
          900: '#12201B',
          800: '#1C2B25',
          700: '#33403A',
          600: '#4E564F',
          500: '#6B645C',
          400: '#8C8478',
          300: '#C4B8A4',
          200: '#D9D0BE',
          100: '#EBE4D6',
          50:  '#F7F3EA',
        },
        emerald: {
          950: '#00281E',
          900: '#003D2D',
          800: '#004833',
          700: '#00563F',
          600: '#006A4E',
          500: '#007A5A',
          400: '#2F9A78',
          300: '#6FBEA4',
          200: '#9ED4C0',
          100: '#C9E6DA',
          50:  '#E7F4EF',
        },
        amber: {
          500: '#F59E0B',
          600: '#D97706',
        },
        rose: {
          500: '#F43F5E',
          600: '#E11D48',
        },
        trade: {
          green:  '#006A4E', /* Flag green, the logo field */
          amber:  '#F59E0B', /* Tariff / Alert */
          rose:   '#F43F5E', /* Middleman Loss */
          blue:   '#38BDF8', /* Telemetry / Coordinates */
        },
        surface: {
          1: 'var(--surface-1)',
          2: 'var(--surface-2)',
        },
        'border-subtle': 'var(--border-subtle)',
      },
      fontFamily: {
        sans:   ['Inter', 'Noto Sans Bengali', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
        display: ['Inter', 'Noto Sans Bengali', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
        bangla: ['Inter', 'Noto Sans Bengali', '-apple-system', 'sans-serif'],
        mono:   ['JetBrains Mono', 'Consolas', 'monospace'],
      },
      fontSize: {
        '2xs': ['0.6875rem', { lineHeight: '1rem' }],
      },
      borderRadius: {
        'sm': '4px',
        'md': '8px',
        'lg': '12px',
        'xl': '16px',
        '2xl': '20px',
      },
      animation: {
        'wave':        'wave-bar 0.9s cubic-bezier(0.65, 0, 0.35, 1) infinite',
        'fade-in':     'fadeIn 0.18s cubic-bezier(0.16, 1, 0.3, 1)',
        'slide-up':    'slideUp 0.22s cubic-bezier(0.16, 1, 0.3, 1)',
      },
      keyframes: {
        'wave-bar': {
          '0%, 100%': { transform: 'scaleY(0.28)' },
          '50%':      { transform: 'scaleY(1)'   },
        },
        fadeIn: {
          '0%':   { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%':   { transform: 'translateY(6px)', opacity: '0' },
          '100%': { transform: 'translateY(0)',    opacity: '1' },
        },
      },
      minHeight: {
        'tap': '44px',
      },
      minWidth: {
        'tap': '44px',
      },
    },
  },
  plugins: [],
}
