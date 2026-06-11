/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,jsx}',
    './components/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#fef2f2',
          100: '#fee2e2',
          500: '#ef4444',
          600: '#dc2626',
          700: '#b91c1c',
          900: '#7f1d1d',
        },
        belt: {
          white: '#ffffff',
          yellow: '#fbbf24',
          orange: '#fb923c',
          green: '#22c55e',
          blue: '#3b82f6',
          brown: '#92400e',
          black: '#171717',
        },
      },
    },
  },
  plugins: [],
};
