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
        bg: 'hsl(240 5% 98%)',
        accent: 'hsl(40 90% 55%)',
        danger: 'hsl(0 70% 50%)',
        primary: 'hsl(240 80% 50%)',
        success: 'hsl(140 60% 45%)',
        surface: 'hsl(0 0% 100%)',
        warning: 'hsl(35 80% 55%)',
        'text-primary': 'hsl(240 5% 15%)',
        'text-secondary': 'hsl(240 5% 45%)',
      },
      borderRadius: {
        'sm': '4px',
        'md': '8px',
        'lg': '12px',
        'xl': '16px',
      },
      spacing: {
        'xs': '4px',
        'sm': '8px',
        'md': '12px',
        'lg': '16px',
        'xl': '24px',
      },
      boxShadow: {
        'card': '0 4px 12px hsla(240, 5%, 15%, 0.08)',
        'modal': '0 16px 48px hsla(240, 5%, 15%, 0.12)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      transitionDuration: {
        '200': '200ms',
        '300': '300ms',
      },
    },
  },
  plugins: [],
}
