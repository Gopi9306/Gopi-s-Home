/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: '#FFFFFF',
        foreground: '#111111',
        sidebar: {
          DEFAULT: '#111111',
          foreground: '#FFFFFF',
          muted: '#8E8E8E',
          hover: '#1F1F1F',
          active: '#262626',
          border: '#2A2A2A',
        },
        surface: {
          DEFAULT: '#FFFFFF',
          subtle: '#F5F5F5',
          muted: '#EFEFEF',
        },
        border: {
          DEFAULT: '#E5E5E5',
          strong: '#111111',
        },
        muted: {
          DEFAULT: '#737373',
          dark: '#525252',
          light: '#A3A3A3',
        },
        mono: {
          50: '#FAFAFA',
          100: '#F5F5F5',
          200: '#E5E5E5',
          300: '#D4D4D4',
          400: '#A3A3A3',
          500: '#737373',
          600: '#525252',
          700: '#404040',
          800: '#262626',
          900: '#171717',
          950: '#111111',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      borderRadius: {
        DEFAULT: '6px',
      }
    },
  },
  plugins: [],
};
