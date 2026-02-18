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

        // Brand Named Colors (exact from brand kit pages 6-8)
        ivory: '#FFFFF0',     // "Use Ivory as white when possible"
        ranger: '#13290B',    // "Use Ranger as black when possible"
        bronze: '#D3863A',    // Subheads, accent elements
        forest: '#229944',    // Footnotes, lighter green UI
        moonstone: '#5C9EAD', // Secondary: icons, stats, data viz
        lapis: '#033F63',     // Secondary: deep blue accent
        eggplant: '#420217',  // Secondary: critical/severe
        plum: '#8D3B72',      // Secondary: category badges
        auburn: '#AB2133',    // Secondary: danger/destructive

        // Primary Green Scale (centered on brand Green #12722E)
        primary: {
          50: '#ECFDF3',
          100: '#D1FAE5',
          200: '#A7F3D0',
          300: '#6EE7B7',
          400: '#34D399',
          500: '#229944',   // Forest (brand kit)
          600: '#12722E',   // BRAND GREEN (brand kit page 6)
          700: '#0E5C24',
          800: '#0A461B',
          900: '#073013',
          950: '#041D0B',
        },

        // Secondary - Neutral grays
        secondary: {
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
          950: '#0A0A0A',
        },

        // Accent - Bronze scale (centered on brand Bronze #D3863A)
        accent: {
          50: '#FFF8F0',
          100: '#FDEBD0',
          200: '#F5D5A8',
          300: '#E8BA78',
          400: '#DCA050',
          500: '#D3863A',   // BRONZE (brand kit page 7)
          600: '#B8702E',
          700: '#925923',
          800: '#6E4319',
          900: '#4A2D11',
        },

        // Semantic colors for EAP case management
        success: {
          50: '#ECFDF5',
          100: '#D1FAE5',
          500: '#059669',
          600: '#047857',
          700: '#065F46',
        },
        warning: {
          50: '#FFFBEB',
          100: '#FEF3C7',
          500: '#D97706',
          600: '#B45309',
          700: '#92400E',
        },
        danger: {
          50: '#FEF2F2',
          100: '#FEE2E2',
          500: '#DC2626',
          600: '#AB2133',   // AUBURN (brand kit page 8)
          700: '#991B1B',
        },
        info: {
          50: '#EFF6FF',
          100: '#DBEAFE',
          500: '#3B82F6',
          600: '#2563EB',
          700: '#1D4ED8',
        },

        // Surface colors
        surface: {
          DEFAULT: '#FFFFFF',
          secondary: '#FAFBFC',
          tertiary: '#F3F4F6',
        },

        // Border colors
        border: {
          DEFAULT: '#E5E7EB',
          secondary: '#D1D5DB',
          focus: '#12722E',   // Brand Green
        },
      },

      fontFamily: {
        // Brand Kit page 9: "Use Philosopher family for headlines"
        display: ['var(--font-philosopher)', 'Georgia', 'Times New Roman', 'serif'],
        // Brand Guidelines: "Roboto is the only approved typeface"
        sans: ['var(--font-roboto)', 'Helvetica Neue', 'Arial', 'sans-serif'],
        mono: ['var(--font-roboto-mono)', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },

      fontSize: {
        'xs': ['0.75rem', { lineHeight: '1rem' }],
        'sm': ['0.875rem', { lineHeight: '1.25rem' }],
        'base': ['1rem', { lineHeight: '1.5rem' }],
        'lg': ['1.125rem', { lineHeight: '1.75rem' }],
        'xl': ['1.25rem', { lineHeight: '1.75rem' }],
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
        'xs': '0.125rem',
        'sm': '0.25rem',
        'DEFAULT': '0.375rem',
        'md': '0.5rem',
        'lg': '0.75rem',
        'xl': '1rem',
        '2xl': '1.5rem',
      },
      boxShadow: {
        'xs': '0 1px 2px 0 rgb(0 0 0 / 0.05)',
        'sm': '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
        'DEFAULT': '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
        'md': '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
        'lg': '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
        'xl': '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)',
        'card': '0 1px 3px 0 rgb(0 0 0 / 0.05), 0 1px 2px -1px rgb(0 0 0 / 0.05)',
        'card-hover': '0 4px 12px 0 rgb(0 0 0 / 0.08)',
        'dropdown': '0 4px 12px 0 rgb(0 0 0 / 0.15)',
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
