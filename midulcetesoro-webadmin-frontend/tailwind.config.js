/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Mi Dulce Tesoro brand colors
        brand: {
          brown: '#762F1D',      // Primary brand brown
          orange: '#EEA159',     // Primary brand orange
          'brown-light': '#8B4A37', // Lighter brown variant
          'brown-dark': '#5A2416',  // Darker brown variant
          'orange-light': '#F2B574', // Lighter orange variant
          'orange-dark': '#D4904A',  // Darker orange variant
        },
        // Semantic colors using brand palette
        primary: '#762F1D',
        secondary: '#EEA159',
        accent: '#F2B574',
        cream: '#FFF9F1',       // Warm background
        text: '#3C1F0F',        // Dark text
        'text-light': '#8B4A37', // Lighter text
        border: '#E0D6CE',      // Subtle borders
        error: '#dc2626',
        success: '#16a34a',
        warning: '#d97706',
      },
    },
  },
  plugins: [],
};