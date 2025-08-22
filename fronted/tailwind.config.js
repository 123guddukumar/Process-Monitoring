export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#1E3A8A', // Deep blue for light mode
        secondary: '#3B82F6', // Bright blue for buttons
        accent: '#10B981', // Green for highlights
        background: '#F3F4F6', // Light gray background
        darkPrimary: '#1F2937', // Dark gray for dark mode
        darkSecondary: '#60A5FA', // Lighter blue for dark mode buttons
        darkAccent: '#34D399', // Brighter green for dark mode highlights
        darkBackground: '#111827', // Deep dark background
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  darkMode: 'class',
  plugins: [],
}