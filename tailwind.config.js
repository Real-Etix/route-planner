/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#ff6b00',
          dark: '#e25e00',
        },
      },
    },
  },
  plugins: [],
};
