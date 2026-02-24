import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // =========================================
        // PowerVision EAP Brand Colors
        // Source: Brand Kit (Sept 30, 2024)
        // =========================================

        // Brand Named Colors (exact names from brand kit pages 6-8)
        // Primary (page 6-7)
        'brand-green': '#12722E', // Primary brand color (avoids Tailwind default 'green' conflict)
        ivory: '#FFFFF0', // "Use Ivory as white when possible"
        bronze: '#D3863A', // Subheads, accent elements
        ranger: '#13290B', // "Use Ranger as black when possible"
        forest: '#229944', // Footnotes, lighter green UI
        // Secondary (page 8)
        moonstone: '#5C9EAD', // Icons, stats, data viz
        lapis: '#033F63', // Deep blue accent
        eggplant: '#420217', // Critical/severe
        plum: '#8D3B72', // Category badges
        auburn: '#AB2133', // Danger/destructive

        // Primary scale — tints toward Ivory, shades toward Ranger
        // Anchored on Green #12722E (page 6) + Forest #229944 (page 7)
        primary: {
          50: '#F3F8E6',
          100: '#E3EED9',
          200: '#C4DCC0',
          300: '#A0C7A2',
          400: '#71AA7C',
          500: '#229944', // Forest (brand kit page 7)
          600: '#12722E', // Green (brand kit page 6)
          700: '#125C24',
          800: '#134A1B',
          900: '#133B14',
          950: '#13320F',
        },

        // Secondary/Neutral scale — tints of Ranger #13290B toward Ivory #FFFFF0
        // Warm olive-tinted neutrals derived from brand colors
        secondary: {
          50: '#F8F9E9',
          100: '#F1F2E2',
          200: '#E0E3D2',
          300: '#CBD0BE',
          400: '#A1A994',
          500: '#7D8972',
          600: '#5F6D54',
          700: '#47583D',
          800: '#2F4326',
          900: '#1F3416',
          950: '#13290B', // Ranger (brand kit page 7)
        },

        // Accent scale — tints toward Ivory, shades toward Ranger
        // Anchored on Bronze #D3863A (page 7)
        accent: {
          50: '#FDF9E7',
          100: '#FAF0DA',
          200: '#F4E1C3',
          300: '#EBC99E',
          400: '#E0AA71',
          500: '#D3863A', // Bronze (brand kit page 7)
          600: '#A36F2E',
          700: '#7D5C25',
          800: '#564A1B',
          900: '#363A13',
        },

        // Semantic colors — all derived from brand kit colors
        // Success from Forest #229944 + Green #12722E
        success: {
          50: '#F4FAE7',
          100: '#E4F3DB',
          200: '#C4E6C8',
          400: '#3BAF5E',
          500: '#229944', // Forest (brand kit page 7)
          600: '#1B7F38', // Fixed: was #12722E (= primary-600); now distinct
          700: '#1C6C2D',
        },
        // Warning from Bronze #D3863A
        warning: {
          50: '#FDF9E7',
          100: '#FAF0DA',
          200: '#F9DFB2',
          400: '#E0A95A',
          500: '#D3863A', // Bronze (brand kit page 7)
          600: '#A36F2E',
          700: '#7D5C25',
        },
        // Danger from Auburn #AB2133
        danger: {
          50: '#FBF4E7',
          100: '#F5E4D9',
          200: '#F0C5C1',
          400: '#D4505A',
          500: '#C43842', // Auburn-derived midtone (between spec and auburn)
          600: '#AB2133', // Auburn (brand kit page 8)
          700: '#762425',
        },
        // Info from Moonstone #5C9EAD + Lapis #033F63
        info: {
          50: '#F7FAED',
          100: '#EBF3E8',
          200: '#C3DBE5',
          400: '#7DB9C7',
          500: '#5C9EAD', // Moonstone (brand kit page 8)
          600: '#467B7C',
          700: '#033F63', // Lapis (brand kit page 8)
        },

        // Surface — derived from Ivory #FFFFF0 shaded toward Ranger
        surface: {
          DEFAULT: '#FFFFF0', // Ivory (brand kit page 6)
          secondary: '#F8F9E9',
          tertiary: '#F1F2E2',
        },

        // Border — Ranger #13290B tinted heavily toward Ivory
        border: {
          DEFAULT: '#DCDFCE',
          secondary: '#C6CCB9',
          focus: '#12722E', // Green (brand kit page 6)
        },
      },

      fontFamily: {
        // Brand Kit page 9: "Use Philosopher family for headlines"
        display: ['var(--font-philosopher)', 'Georgia', 'Times New Roman', 'serif'],
        // Brand Guidelines: "Roboto is the only approved typeface"
        sans: ['var(--font-roboto)', 'Helvetica Neue', 'Arial', 'sans-serif'],
        // Brand Kit page 9: Only Philosopher and Roboto approved
        mono: ['var(--font-roboto-mono)', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },

      fontSize: {
        xs: ['0.75rem', { lineHeight: '1rem' }],
        sm: ['0.875rem', { lineHeight: '1.25rem' }],
        base: ['1rem', { lineHeight: '1.5rem' }],
        lg: ['1.125rem', { lineHeight: '1.75rem' }],
        xl: ['1.25rem', { lineHeight: '1.75rem' }],
        '2xl': ['1.5rem', { lineHeight: '2rem' }],
        '3xl': ['1.875rem', { lineHeight: '2.25rem' }],
        '4xl': ['2.25rem', { lineHeight: '2.5rem' }],
        '5xl': ['3rem', { lineHeight: '1' }],
      },
      spacing: {
        '4.5': '1.125rem',
        '13': '3.25rem',
        '15': '3.75rem',
        '18': '4.5rem',
        '88': '22rem',
      },
      borderRadius: {
        xs: '0.125rem',
        sm: '0.25rem',
        DEFAULT: '0.375rem',
        md: '0.5rem',
        lg: '0.75rem',
        xl: '1rem',
        '2xl': '1.5rem',
      },
      boxShadow: {
        xs: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
        sm: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
        DEFAULT: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
        md: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
        lg: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
        xl: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)',
        card: '0 1px 3px 0 rgb(0 0 0 / 0.05), 0 1px 2px -1px rgb(0 0 0 / 0.05)',
        'card-hover': '0 4px 12px 0 rgb(0 0 0 / 0.08)',
        dropdown: '0 4px 12px 0 rgb(0 0 0 / 0.15)',
      },
      animation: {
        'fade-in': 'fadeIn 0.2s ease-out',
        'fade-out': 'fadeOut 0.2s ease-in',
        'slide-in': 'slideIn 0.2s ease-out',
        'slide-out': 'slideOut 0.2s ease-in',
        'scale-in': 'scaleIn 0.15s ease-out',
        'spin-slow': 'spin 2s linear infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        fadeOut: {
          '0%': { opacity: '1' },
          '100%': { opacity: '0' },
        },
        slideIn: {
          '0%': { transform: 'translateY(-10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        slideOut: {
          '0%': { transform: 'translateY(0)', opacity: '1' },
          '100%': { transform: 'translateY(-10px)', opacity: '0' },
        },
        scaleIn: {
          '0%': { transform: 'scale(0.95)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
      },
      transitionDuration: {
        '0': '0ms',
        '150': '150ms',
        '200': '200ms',
        '250': '250ms',
        '300': '300ms',
      },
    },
  },
  plugins: [],
};

export default config;
