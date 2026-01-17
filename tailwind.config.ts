import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        ieee: {
          blue: '#00629B',
          'blue-light': '#0078D4',
          'blue-dark': '#004578',
        },
        dark: {
          bg: '#080808',
          surface: '#0a0a0a',
          border: 'rgba(245, 245, 245, 0.12)',
          hover: 'rgba(245, 245, 245, 0.06)',
        },
      },
      fontFamily: {
        sans: ['Space Grotesk', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
export default config

