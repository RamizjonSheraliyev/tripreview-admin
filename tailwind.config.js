module.exports = {
  content: ['./app/**/*.{js,jsx}', './components/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#1ABC7B',
          dark: '#17A66D',
          light: '#E8F7F0'
        },
        dark: '#1A1A1A',
        gray: {
          text: '#6B7280',
          border: '#E5E7EB',
          bg: '#F9FAFB'
        }
      }
    }
  },
  plugins: []
};
