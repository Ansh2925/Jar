/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f0f9ff',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
        },
        gratify: {
          light: '#e0f2fe',
          DEFAULT: '#0891b2',
          dark: '#164e63',
        },
        // Custom glass colors
        glass: {
          100: '#F8FAFC',
          200: '#EEF2F7',
        },
        // Custom accent colors
        accent: {
          coral: '#FF8A80',
          mint: '#A7F3D0',
          lavender: '#C4B5FD',
          sun: '#FDE68A',
          teal: '#67E8F9',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        // Custom font families
        display: ['RoundedDisplay', 'Inter', 'system-ui', 'sans-serif'],
        body: ['Inter', 'system-ui', 'sans-serif'],
      },
      // Custom box shadows
      boxShadow: {
        'jar-halo': '0 8px 40px rgba(99, 102, 241, 0.12)',
      },
      // Custom border radius
      borderRadius: {
        'jar': '1.5rem',
      },
      animation: {
        'float': 'float 6s ease-in-out infinite',
        'spin-slow': 'spin 20s linear infinite',
        'shimmer': 'shimmer 2s linear infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
        'bounce-slow': 'bounce 3s infinite',
        // Custom jar animations
        'jar-float': 'jarFloat 6s ease-in-out infinite',
        'hue-pulse': 'huePulse 4s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-20px)' },
        },
        shimmer: {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(100%)' },
        },
        glow: {
          '0%': { boxShadow: '0 0 5px rgba(59, 130, 246, 0.5)' },
          '100%': { boxShadow: '0 0 20px rgba(59, 130, 246, 0.8)' },
        },
        // Custom jar keyframes
        jarFloat: {
          '0%, 100%': { 
            transform: 'translateY(0px) rotate(0deg)',
            filter: 'hue-rotate(0deg)',
          },
          '25%': { 
            transform: 'translateY(-12px) rotate(1deg)',
            filter: 'hue-rotate(15deg)',
          },
          '50%': { 
            transform: 'translateY(-18px) rotate(0deg)',
            filter: 'hue-rotate(30deg)',
          },
          '75%': { 
            transform: 'translateY(-8px) rotate(-1deg)',
            filter: 'hue-rotate(15deg)',
          },
        },
        huePulse: {
          '0%, 100%': { 
            filter: 'hue-rotate(0deg) saturate(1) brightness(1)',
            transform: 'scale(1)',
          },
          '25%': { 
            filter: 'hue-rotate(90deg) saturate(1.2) brightness(1.1)',
            transform: 'scale(1.02)',
          },
          '50%': { 
            filter: 'hue-rotate(180deg) saturate(1.4) brightness(1.2)',
            transform: 'scale(1.05)',
          },
          '75%': { 
            filter: 'hue-rotate(270deg) saturate(1.2) brightness(1.1)',
            transform: 'scale(1.02)',
          },
        },
      },
      spacing: {
        '18': '4.5rem',
        '88': '22rem',
      },
      backdropBlur: {
        xs: '2px',
      },
    },
  },
  plugins: [],
};
