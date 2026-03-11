/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#FA7275',
          dark:   '#EA6365',
        },
        ink:    '#131524',
        subink: '#333F4E',
        surface:'#F2F5F9',
        panel:  '#F2F4F8',
        stroke: '#E5E7EB',
        accent: {
          coral:  '#FF7474',
          mint:   '#3DD9B3',
          orange: '#F9AB72',
          lilac:  '#EEA8FD',
          blue:   '#56B8FF',
        },
        error:  '#B80000',
        white:  '#FFFFFF',
        slate:  '#A3B2C7',
        ink900: '#04050C'
      },
      fontFamily: {
        sans: ['Poppins', 'ui-sans-serif', 'system-ui', 'Segoe UI', 'Roboto', 'Arial', 'sans-serif'],
      },
      borderRadius: {
        card: '16px',
        pill: '9999px',
      },
      boxShadow: {
        soft: '0 8px 24px rgba(4,5,12,0.08)',
        pill: '0 8px 20px rgba(250,114,117,0.35)',
      }
    },
  },
  plugins: [],
};
