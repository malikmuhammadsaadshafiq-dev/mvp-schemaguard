import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        outfit: ['var(--font-outfit)', 'sans-serif'],
      },
      colors: {
        primary: '#818cf8',
        accent: '#6366f1',
        clay: {
          light: '#f0f4ff',
          DEFAULT: '#e0e7ff',
          dark: '#c7d2fe',
        }
      },
      boxShadow: {
        'clay': '0 12px 24px rgba(0,0,0,.15), inset 0 -4px 8px rgba(0,0,0,.1), inset 0 4px 8px rgba(255,255,255,.4)',
        'clay-hover': '0 20px 32px rgba(0,0,0,.2), inset 0 -4px 8px rgba(0,0,0,.1), inset 0 4px 8px rgba(255,255,255,.4)',
        'button': '0 8px 16px rgba(99,102,241,.4), inset 0 2px 4px rgba(255,255,255,.3)',
        'button-active': '0 4px 8px rgba(99,102,241,.3), inset 0 2px 4px rgba(0,0,0,.1)',
      },
      animation: {
        'fade-in-up': 'fadeInUp 0.6s cubic-bezier(0.22, 1, 0.36, 1) forwards',
        'slide-in-right': 'slideInRight 0.4s cubic-bezier(0.22, 1, 0.36, 1) forwards',
        'slide-out-left': 'slideOutLeft 0.3s cubic-bezier(0.22, 1, 0.36, 1) forwards',
        'shimmer': 'shimmer 2s infinite',
      },
      keyframes: {
        fadeInUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideInRight: {
          '0%': { transform: 'translateX(100%)', opacity: '0' },
          '100%': { transform: 'translateX(0)', opacity: '1' },
        },
        slideOutLeft: {
          '0%': { transform: 'translateX(0)', opacity: '1' },
          '100%': { transform: 'translateX(-100%)', opacity: '0' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
    },
  },
  plugins: [],
}
export default config