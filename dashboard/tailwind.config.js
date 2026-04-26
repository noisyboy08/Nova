/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#0a0a0f',
        surface: '#111118',
        surface2: '#15151f',
        border: '#1e1e2e',
        primary: '#6366f1',
        primaryBright: '#818cf8',
        success: '#10b981',
        warning: '#f59e0b',
        danger: '#ef4444',
        orange: '#f97316',
        textPrimary: '#f1f5f9',
        textMuted: '#64748b',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        glow: '0 0 20px rgba(99,102,241,0.35)',
        card: '0 4px 16px rgba(0,0,0,0.35)',
        cardHover: '0 8px 28px rgba(99,102,241,0.25)',
      },
      keyframes: {
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        pulseGlow: {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(16,185,129,0.5)' },
          '50%': { boxShadow: '0 0 24px 6px rgba(16,185,129,0.45)' },
        },
        warnPulse: {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(239,68,68,0.45)' },
          '50%': { boxShadow: '0 0 22px 5px rgba(239,68,68,0.5)' },
        },
        shake: {
          '0%,100%': { transform: 'translateX(0)' },
          '25%': { transform: 'translateX(-2px)' },
          '75%': { transform: 'translateX(2px)' },
        },
        shimmerBlue: {
          '0%,100%': { boxShadow: '0 0 0 0 rgba(99,102,241,0.35)' },
          '50%': { boxShadow: '0 0 18px 4px rgba(99,102,241,0.45)' },
        },
      },
      animation: {
        shimmer: 'shimmer 1.6s linear infinite',
        pulseGlow: 'pulseGlow 2.4s ease-in-out infinite',
        warnPulse: 'warnPulse 1.8s ease-in-out infinite',
        shake: 'shake 0.45s ease-in-out 1',
        shimmerBlue: 'shimmerBlue 3s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
