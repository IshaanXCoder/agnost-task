/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'] },
      colors: {
        border: '#262626',
        input: '#262626',
        ring: '#525252',
        background: '#0a0a0a',
        foreground: '#fafafa',
        primary: { DEFAULT: '#fafafa', foreground: '#0a0a0a' },
        secondary: { DEFAULT: '#1a1a1a', foreground: '#fafafa' },
        muted: { DEFAULT: '#1a1a1a', foreground: '#a3a3a3' },
        accent: { DEFAULT: '#1a1a1a', foreground: '#fafafa' },
        destructive: { DEFAULT: '#7f1d1d', foreground: '#fafafa' },
        card: { DEFAULT: '#0a0a0a', foreground: '#fafafa' },
      },
    },
  },
  plugins: [],
};
