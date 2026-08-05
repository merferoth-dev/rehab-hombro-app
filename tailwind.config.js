/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Signature palette: deep teal (recovery/calm) + warm coral (motivation/energy)
        teal: {
          50: '#EFFAF8',
          100: '#D7F0EB',
          200: '#AEE0D8',
          300: '#7BCBBE',
          400: '#45AC9C',
          500: '#248F7F',
          600: '#0F766E', // primary
          700: '#0C5F59',
          800: '#0A4B47',
          900: '#083D3A'
        },
        coral: {
          50: '#FFF3EF',
          100: '#FFE1D6',
          200: '#FFC1AB',
          300: '#FF9C7A',
          400: '#FB7A52',
          500: '#F15A2F', // accent
          600: '#D6431C',
          700: '#B03416',
          800: '#8A2A15',
          900: '#6F2415'
        },
        ink: {
          50: '#F7F9F9',
          100: '#EDF1F1',
          200: '#D9E1E1',
          800: '#1E2A2A',
          900: '#12191A'
        }
      },
      fontFamily: {
        display: ['"Lexend"', 'system-ui', 'sans-serif'],
        sans: ['"Inter"', 'system-ui', 'sans-serif']
      },
      borderRadius: {
        xl2: '1.25rem'
      },
      boxShadow: {
        soft: '0 8px 24px -8px rgba(15, 118, 110, 0.25)',
        card: '0 2px 12px rgba(18, 25, 26, 0.06)'
      },
      keyframes: {
        breathe: {
          '0%, 100%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(1.04)' }
        },
        'pop-in': {
          '0%': { opacity: 0, transform: 'scale(0.92) translateY(8px)' },
          '100%': { opacity: 1, transform: 'scale(1) translateY(0)' }
        }
      },
      animation: {
        breathe: 'breathe 3.2s ease-in-out infinite',
        'pop-in': 'pop-in 0.35s cubic-bezier(0.16, 1, 0.3, 1)'
      }
    }
  },
  plugins: []
};
