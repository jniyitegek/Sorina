/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        sorina: {
          bg: '#F8FAFC',
          card: '#FFFFFF',
          accent: '#574874',
          'accent-light': '#7E6B9E',
          muted: '#64748B',
          border: '#E2E8F0',
          'card-hover': '#F1F5F9',
        },
      },
      fontFamily: {
        sans: ['Jost', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'gradient-accent': 'linear-gradient(135deg, #7E6B9E 0%, #574874 100%)',
        'gradient-dark': 'linear-gradient(135deg, #F8FAFC 0%, #E2E8F0 100%)',
        'gradient-card': 'linear-gradient(135deg, #FFFFFF 0%, #F8FAFC 100%)',
      },
      boxShadow: {
        'glow-accent': '0 4px 14px rgba(87, 72, 116, 0.25)',
        'glow-light': '0 4px 14px rgba(126, 107, 158, 0.25)',
        'card': '0 2px 8px rgba(0, 0, 0, 0.05)',
        'card-hover': '0 8px 24px rgba(0, 0, 0, 0.08)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'spin-slow': 'spin 3s linear infinite',
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'slide-up': 'slideUp 0.4s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
}
