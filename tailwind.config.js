/** @type {import('tailwindcss').Config} */
export default {
    content: [
      "./index.html",
      "./src/**/*.{vue,js,ts,jsx,tsx}",
    ],
    theme: {
      extend: {
        colors: {
          primary: {
            50: '#f0fdf4',
            100: '#dcfce7',
            200: '#bbf7d0',
            300: '#86efac',
            400: '#4ade80',
            500: '#10b981',
            600: '#059669',
            700: '#047857',
            800: '#065f46',
            900: '#064e3b',
          }
        },
        animation: {
          'slide-down': 'slideDown 0.3s ease-out',
          'fade-in': 'fadeIn 0.2s ease-in',
          'bounce-subtle': 'bounceSubtle 2s infinite'
        },
        keyframes: {
          slideDown: {
            '0%': { transform: 'translateY(-100%)', opacity: 0 },
            '100%': { transform: 'translateY(0)', opacity: 1 }
          },
          fadeIn: {
            '0%': { opacity: 0 },
            '100%': { opacity: 1 }
          },
          bounceSubtle: {
            '0%, 100%': { transform: 'translateY(0)' },
            '50%': { transform: 'translateY(-10px)' }
          }
        }
      },
    },
    plugins: [],
  }