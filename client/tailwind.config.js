/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        display: ['"Instrument Serif"', 'Georgia', 'serif'],
        mono: ['"DM Mono"', 'monospace'],
      },
      colors: {
        // PlantPedia-inspired green palette — sage/forest, not neon
        green: {
          50:  '#f2f9f5',
          100: '#e3f3ea',
          200: '#c2e4cf',
          300: '#93cfa9',
          400: '#5db37e',
          500: '#3a9460',
          600: '#2d7a4f',
          700: '#266341',
          800: '#224f36',
          900: '#1d412d',
        },
        // Primary brand — matches PlantPedia's green
        p: {
          DEFAULT: '#2d7a4f',
          50:  '#f2f9f5',
          100: '#e3f3ea',
          200: '#c2e4cf',
          300: '#93cfa9',
          400: '#5db37e',
          500: '#3a9460',
          600: '#2d7a4f',
          700: '#266341',
          800: '#224f36',
          900: '#1d412d',
        },
      },
      animation: {
        'fade-up':   'fadeUp 0.2s ease both',
        'scale-in':  'scaleIn 0.15s ease both',
        'slide-down':'slideDown 0.18s ease both',
      },
      keyframes: {
        fadeUp:    { from: { opacity: '0', transform: 'translateY(8px)'  }, to: { opacity: '1', transform: 'translateY(0)'  } },
        scaleIn:   { from: { opacity: '0', transform: 'scale(0.97)'      }, to: { opacity: '1', transform: 'scale(1)'       } },
        slideDown: { from: { opacity: '0', transform: 'translateY(-6px)' }, to: { opacity: '1', transform: 'translateY(0)'  } },
      },
      boxShadow: {
        'card': '0 1px 3px 0 rgba(0,0,0,0.06), 0 1px 2px -1px rgba(0,0,0,0.04)',
        'modal': '0 20px 60px -10px rgba(0,0,0,0.18), 0 4px 16px -4px rgba(0,0,0,0.08)',
        'dropdown': '0 4px 16px -4px rgba(0,0,0,0.12), 0 1px 4px -1px rgba(0,0,0,0.06)',
      },
    },
  },
  plugins: [],
}
