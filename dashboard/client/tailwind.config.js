/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        apx: {
          white: '#FAF6F0',
          'stone-50': '#EFE5DA',
          'stone-100': '#E4D5C5',
          'stone-200': '#D5C2AE',
          'stone-300': '#BDA68E',
          'stone-400': '#9E846B',
          'charcoal-900': '#1E130C',
          'charcoal-800': '#2E1F14',
          'charcoal-700': '#422E20',
          body: '#3B291C',
          muted: '#5C4432',
          bronze: '#3D2614',
          'bronze-dark': '#26160A',
          'bronze-light': '#5E3D22',
          'bronze-bg': '#E6D6C5',
          promo: '#D94E1F',
          'new-tag': '#B8732A'
        }
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['Inter', 'Arimo', '-apple-system', 'BlinkMacSystemFont', 'sans-serif']
      },
      boxShadow: {
        'apx-card': '0 6px 18px rgba(46, 31, 20, 0.06)',
        'apx-hover': '0 14px 32px rgba(46, 31, 20, 0.12)',
        'apx-modal': '0 24px 60px rgba(30, 19, 12, 0.24)',
        'apx-btn': '0 6px 18px rgba(92, 67, 44, 0.25)'
      }
    }
  },
  plugins: []
};
