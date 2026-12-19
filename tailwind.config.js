export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: ['class', '[data-theme="dark"]'],
  theme: {
    extend: {
      colors: {
        obsidian: '#0A0A0C',
        gold: { DEFAULT: '#D4AF37', light: '#F3D578' },
        cream: '#F5F0E6',
        ivory: '#FAF8F5',
        beige: '#EAE4DC',
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', 'serif'],
        body: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
