/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          blue: '#0B4F9C',
          blueDark: '#073973',
          blueLight: '#E5EFFC',
          bg: '#F2F6FC',
          card: '#FFFFFF',
          yellow: '#F5B700',
          yellowLight: '#FFF6D6',
          title: '#1A2233',
          muted: '#5A6780',
          border: '#DCE5F2',
          success: '#129C52',
          danger: '#D92D20'
        }
      },
      fontFamily: {
        heading: ['Montserrat', 'sans-serif'],
        body: ['Poppins', 'sans-serif'],
      },
      borderRadius: {
        'card': '20px',
        'card-lg': '24px',
        'btn': '16px',
      },
      boxShadow: {
        'card': '0 8px 24px -4px rgba(11, 79, 156, 0.08), 0 2px 6px -1px rgba(26, 34, 51, 0.04)',
        'card-hover': '0 14px 32px -4px rgba(11, 79, 156, 0.14), 0 4px 10px -2px rgba(26, 34, 51, 0.06)',
        'blue-glow': '0 8px 20px -2px rgba(11, 79, 156, 0.32)',
        'yellow-glow': '0 8px 20px -2px rgba(245, 183, 0, 0.35)',
      }
    },
  },
  plugins: [],
}
