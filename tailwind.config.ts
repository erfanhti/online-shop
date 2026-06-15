import type { Config } from 'tailwindcss';

export default {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Primary: Violet/Purple (Glassmorphism accent)
        primary: {
          50: '#F8EDFF',
          100: '#F3DDFF',
          200: '#E9BFFF',
          300: '#D8A0FF',
          400: '#C77DFF',
          500: '#B76EFF',
          600: '#7C3AED', // light mode primary
          700: '#6D28D9',
          800: '#5B21B6',
          900: '#4C1D95',
        },
        // Secondary: Cyan (Glassmorphism secondary accent)
        secondary: {
          50: '#ECFDFD',
          100: '#CFFAFE',
          200: '#A5F3FC',
          300: '#67E8F9',
          400: '#06B6D4',
          500: '#0891B2',
          600: '#0E7490',
          700: '#155E75',
          800: '#164E63',
          900: '#083344',
        },
        // Glass backgrounds (semi-transparent variants)
        glass: {
          light: 'rgba(255, 255, 255, 0.7)',
          lighter: 'rgba(255, 255, 255, 0.8)',
          dark: 'rgba(30, 41, 59, 0.6)',
          darker: 'rgba(30, 41, 59, 0.5)',
        },
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        xs: ['12px', { lineHeight: '16px', letterSpacing: '0.5px' }],
        sm: ['14px', { lineHeight: '20px', letterSpacing: '0.25px' }],
        base: ['16px', { lineHeight: '24px', letterSpacing: '0px' }],
        lg: ['18px', { lineHeight: '28px', letterSpacing: '0px' }],
        xl: ['20px', { lineHeight: '28px', letterSpacing: '0px' }],
        '2xl': ['24px', { lineHeight: '32px', letterSpacing: '0px' }],
        '3xl': ['30px', { lineHeight: '36px', letterSpacing: '0px' }],
        '4xl': ['36px', { lineHeight: '40px', letterSpacing: '-0.02em' }],
      },
      spacing: {
        xs: '4px',
        sm: '8px',
        md: '12px',
        lg: '16px',
        xl: '24px',
        '2xl': '32px',
        '3xl': '48px',
        '4xl': '64px',
        '5xl': '80px',
        '6xl': '96px',
      },
      borderRadius: {
        xs: '4px',
        sm: '8px',
        md: '12px',
        lg: '16px',
        xl: '20px',
        '2xl': '24px',
      },
      backdropBlur: {
        glass: '8px',
        'glass-md': '12px',
        'glass-lg': '16px',
      },
      boxShadow: {
        // Glass shadows
        'glass-sm': '0 2px 8px rgba(0, 0, 0, 0.08)',
        'glass-md': '0 8px 16px rgba(0, 0, 0, 0.1)',
        'glass-lg': '0 12px 24px rgba(0, 0, 0, 0.12)',
        'glass-xl': '0 16px 32px rgba(0, 0, 0, 0.15)',
        // Glow effects for interactive elements
        'glow-primary': '0 0 16px rgba(124, 58, 237, 0.4)',
        'glow-primary-dark': '0 0 16px rgba(167, 139, 250, 0.2)',
        'glow-secondary': '0 0 16px rgba(6, 182, 212, 0.3)',
      },
      keyframes: {
        'glass-fade-in': {
          '0%': { opacity: '0', backdropFilter: 'blur(0px)' },
          '100%': { opacity: '1', backdropFilter: 'blur(8px)' },
        },
        'glass-scale-in': {
          '0%': { opacity: '0', transform: 'scale(0.95)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        'glass-slide-up': {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'glass-slide-down': {
          '0%': { opacity: '0', transform: 'translateY(-16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'glow-pulse': {
          '0%, 100%': { boxShadow: '0 0 16px rgba(124, 58, 237, 0.4)' },
          '50%': { boxShadow: '0 0 24px rgba(124, 58, 237, 0.6)' },
        },
        'shimmer': {
          '0%': { backgroundPosition: '-1000px 0' },
          '100%': { backgroundPosition: '1000px 0' },
        },
      },
      animation: {
        'glass-fade-in': 'glass-fade-in 0.3s ease-out',
        'glass-scale-in': 'glass-scale-in 0.3s ease-out',
        'glass-slide-up': 'glass-slide-up 0.3s ease-out',
        'glass-slide-down': 'glass-slide-down 0.3s ease-out',
        'glow-pulse': 'glow-pulse 2s ease-in-out infinite',
        'shimmer': 'shimmer 2s infinite',
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
      },
    },
  },
  plugins: [
    require('@tailwindcss/postcss'),
  ],
} satisfies Config;
