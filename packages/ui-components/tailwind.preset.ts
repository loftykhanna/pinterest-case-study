const preset = {
  theme: {
    extend: {
      colors: {
        pin: {
          red: 'var(--pin-red)',
          'red-hover': 'var(--pin-red-hover)',
          dark: 'var(--pin-dark)',
          gray: 'var(--pin-gray)',
          'gray-light': 'var(--pin-gray-light)',
          border: 'var(--pin-border)',
          bg: 'var(--pin-bg)',
          white: 'var(--pin-white)',
        },
      },
      borderRadius: {
        pin: 'var(--pin-radius)',
        'pin-lg': 'var(--pin-radius-lg)',
      },
      fontFamily: {
        sans: ['var(--pin-font)', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        pin: 'var(--pin-shadow)',
        'pin-hover': 'var(--pin-shadow-hover)',
      },
    },
  },
};

export default preset;
