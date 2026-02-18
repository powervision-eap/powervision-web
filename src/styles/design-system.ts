/**
 * PowerVision EAP Design System
 * ================================
 * Source: PowerVision EAP Brand Kit (Sept 30, 2024)
 *
 * Brand Primary Colors:
 *   Green #12722E | Ivory #FFFFF0 | Bronze #D3863A
 *   Ranger #13290B | Forest #229944
 *
 * Brand Secondary Colors:
 *   Moonstone #5C9EAD | Lapis #033F63 | Eggplant #420217
 *   Plum #8D3B72 | Auburn #AB2133
 *
 * Typography:
 *   Headlines: Philosopher (400, 700)
 *   Body/Subheads/Footnotes: Roboto (300, 400, 500, 700)
 *   Logo only: Amaranth (never in UI)
 */

// ==========================================
// COLOR TOKENS
// ==========================================

export const colors = {
  // Brand Named Colors (exact from brand kit pages 6-8)
  brand: {
    green: '#12722E',
    ivory: '#FFFFF0',
    bronze: '#D3863A',
    ranger: '#13290B',
    forest: '#229944',
    moonstone: '#5C9EAD',
    lapis: '#033F63',
    eggplant: '#420217',
    plum: '#8D3B72',
    auburn: '#AB2133',
  },

  // Primary Palette — tints toward Ivory, shades toward Ranger
  // Anchored on Green #12722E (page 6) + Forest #229944 (page 7)
  primary: {
    50: '#F3F8E6',
    100: '#E3EED9',
    200: '#C4DCC0',
    300: '#A0C7A2',
    400: '#71AA7C',
    500: '#229944',   // Forest (brand kit page 7)
    600: '#12722E',   // Green (brand kit page 6)
    700: '#125C24',
    800: '#134A1B',
    900: '#133B14',
    950: '#13320F',
  },

  // Accent Palette — tints toward Ivory, shades toward Ranger
  // Anchored on Bronze #D3863A (page 7)
  accent: {
    50: '#FDF9E7',
    100: '#FAF0DA',
    200: '#F4E1C3',
    300: '#EBC99E',
    400: '#E0AA71',
    500: '#D3863A',   // Bronze (brand kit page 7)
    600: '#A36F2E',
    700: '#7D5C25',
    800: '#564A1B',
    900: '#363A13',
  },

  // Neutral Palette — tints of Ranger #13290B toward Ivory #FFFFF0
  // Warm olive-tinted neutrals derived from brand colors
  neutral: {
    0: '#FFFFF0',     // Ivory (brand kit page 6)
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
    950: '#13290B',   // Ranger (brand kit page 7)
  },

  // Semantic Colors — all derived from brand kit colors
  semantic: {
    success: '#229944',      // Forest (brand kit page 7)
    successLight: '#F4FAE7',
    warning: '#D3863A',      // Bronze (brand kit page 7)
    warningLight: '#FDF9E7',
    danger: '#AB2133',       // Auburn (brand kit page 8)
    dangerLight: '#FBF4E7',
    info: '#5C9EAD',         // Moonstone (brand kit page 8)
    infoLight: '#F7FAED',
  },

  // Surface Colors — derived from Ivory #FFFFF0 shaded toward Ranger
  surface: {
    page: '#FFFFF0',         // Ivory (brand kit page 6)
    card: '#FFFFF0',         // Ivory
    elevated: '#FFFFF0',     // Ivory
    overlay: 'rgba(19, 41, 11, 0.5)', // Ranger @ 50%
  },

  // Text Colors — derived from brand Ranger + other brand colors
  text: {
    primary: '#13290B',      // Ranger (brand kit page 7)
    secondary: '#5F6D54',    // Neutral-600 (from Ranger)
    tertiary: '#7D8972',     // Neutral-500 (from Ranger)
    disabled: '#A1A994',     // Neutral-400 (from Ranger)
    inverse: '#FFFFF0',      // Ivory (brand kit page 6)
    link: '#12722E',         // Green (brand kit page 6)
    linkHover: '#125C24',    // Primary-700 (from Green)
  },

  // Border Colors — Ranger tinted toward Ivory
  border: {
    default: '#DCDFCE',      // From Ranger→Ivory 85%
    secondary: '#C6CCB9',    // From Ranger→Ivory 76%
    focus: '#12722E',        // Green (brand kit page 6)
    error: '#AB2133',        // Auburn (brand kit page 8)
  },
} as const;

// ==========================================
// TYPOGRAPHY
// ==========================================

export const typography = {
  fontFamily: {
    // Brand Kit page 9: "Use Philosopher family for headlines"
    display: 'var(--font-philosopher), Georgia, Times New Roman, serif',
    // Brand Guidelines: "Roboto is the only approved typeface"
    sans: 'var(--font-roboto), Helvetica Neue, Arial, sans-serif',
    // Brand Kit page 9: Only Philosopher and Roboto approved
    mono: 'var(--font-roboto), ui-monospace, SFMono-Regular, monospace',
  },

  // Font Sizes (rem)
  fontSize: {
    xs: '0.75rem',     // 12px
    sm: '0.875rem',    // 14px
    base: '1rem',      // 16px
    lg: '1.125rem',    // 18px
    xl: '1.25rem',     // 20px
    '2xl': '1.5rem',   // 24px
    '3xl': '1.875rem', // 30px
    '4xl': '2.25rem',  // 36px
    '5xl': '3rem',     // 48px
  },

  // Line Heights
  lineHeight: {
    none: '1',
    tight: '1.25',
    snug: '1.375',
    normal: '1.5',
    relaxed: '1.625',
    loose: '2',
  },

  // Font Weights
  fontWeight: {
    light: '300',      // Roboto Light — footnotes, captions
    normal: '400',     // Roboto Regular / Philosopher Regular
    medium: '500',     // Roboto Medium — subheads, labels, nav
    semibold: '600',   // kept for backward compat
    bold: '700',       // Roboto Bold / Philosopher Bold — headlines
  },

  // Letter Spacing
  letterSpacing: {
    tighter: '-0.05em',
    tight: '-0.025em',
    normal: '0',
    wide: '0.025em',
    wider: '0.05em',
  },
} as const;

// Heading Styles
// Brand Kit page 10: Philosopher Bold Headline, Green color on light bg
export const headings = {
  h1: {
    fontFamily: typography.fontFamily.display,
    fontSize: typography.fontSize['4xl'],
    fontWeight: typography.fontWeight.bold,
    lineHeight: typography.lineHeight.tight,
    letterSpacing: typography.letterSpacing.tight,
    color: colors.primary[600],
  },
  h2: {
    fontFamily: typography.fontFamily.display,
    fontSize: typography.fontSize['3xl'],
    fontWeight: typography.fontWeight.bold,
    lineHeight: typography.lineHeight.tight,
    letterSpacing: typography.letterSpacing.tight,
    color: colors.primary[600],
  },
  h3: {
    fontFamily: typography.fontFamily.display,
    fontSize: typography.fontSize['2xl'],
    fontWeight: typography.fontWeight.normal,
    lineHeight: typography.lineHeight.snug,
    color: colors.primary[600],
  },
  // Brand Kit page 10: "Bronze subhead" on light backgrounds
  h4: {
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.medium,
    lineHeight: typography.lineHeight.snug,
    color: colors.brand.bronze,
  },
  h5: {
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.medium,
    lineHeight: typography.lineHeight.normal,
    color: colors.brand.bronze,
  },
  h6: {
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.medium,
    lineHeight: typography.lineHeight.normal,
    color: colors.brand.bronze,
  },
} as const;

// ==========================================
// SPACING
// ==========================================

export const spacing = {
  0: '0',
  px: '1px',
  0.5: '0.125rem',  // 2px
  1: '0.25rem',     // 4px
  1.5: '0.375rem',  // 6px
  2: '0.5rem',      // 8px
  2.5: '0.625rem',  // 10px
  3: '0.75rem',     // 12px
  3.5: '0.875rem',  // 14px
  4: '1rem',        // 16px
  5: '1.25rem',     // 20px
  6: '1.5rem',      // 24px
  7: '1.75rem',     // 28px
  8: '2rem',        // 32px
  9: '2.25rem',     // 36px
  10: '2.5rem',     // 40px
  12: '3rem',       // 48px
  14: '3.5rem',     // 56px
  16: '4rem',       // 64px
  20: '5rem',       // 80px
  24: '6rem',       // 96px
} as const;

// ==========================================
// BORDER RADIUS
// ==========================================

export const borderRadius = {
  none: '0',
  xs: '0.125rem',   // 2px
  sm: '0.25rem',    // 4px
  DEFAULT: '0.375rem', // 6px
  md: '0.5rem',     // 8px
  lg: '0.75rem',    // 12px
  xl: '1rem',       // 16px
  '2xl': '1.5rem',  // 24px
  full: '9999px',
} as const;

// ==========================================
// SHADOWS
// ==========================================

export const shadows = {
  none: 'none',
  xs: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
  sm: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
  DEFAULT: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
  md: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
  lg: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
  xl: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)',
  // Custom shadows
  card: '0 1px 3px 0 rgb(0 0 0 / 0.05), 0 1px 2px -1px rgb(0 0 0 / 0.05)',
  cardHover: '0 4px 12px 0 rgb(0 0 0 / 0.08)',
  dropdown: '0 4px 12px 0 rgb(0 0 0 / 0.15)',
  modal: '0 20px 25px -5px rgb(0 0 0 / 0.15), 0 8px 10px -6px rgb(0 0 0 / 0.1)',
  focus: '0 0 0 4px rgba(18, 114, 46, 0.2)', // Brand Green #12722E @ 20%
} as const;

// ==========================================
// TRANSITIONS
// ==========================================

export const transitions = {
  duration: {
    instant: '0ms',
    fast: '150ms',
    normal: '200ms',
    slow: '300ms',
  },
  easing: {
    linear: 'linear',
    easeIn: 'cubic-bezier(0.4, 0, 1, 1)',
    easeOut: 'cubic-bezier(0, 0, 0.2, 1)',
    easeInOut: 'cubic-bezier(0.4, 0, 0.2, 1)',
  },
} as const;

// ==========================================
// Z-INDEX
// ==========================================

export const zIndex = {
  hide: -1,
  auto: 'auto',
  base: 0,
  docked: 10,
  dropdown: 1000,
  sticky: 1100,
  banner: 1200,
  overlay: 1300,
  modal: 1400,
  popover: 1500,
  tooltip: 1600,
  toast: 1700,
  max: 9999,
} as const;

// ==========================================
// BREAKPOINTS
// ==========================================

export const breakpoints = {
  sm: '640px',
  md: '768px',
  lg: '1024px',
  xl: '1280px',
  '2xl': '1536px',
} as const;

// ==========================================
// COMPONENT TOKENS
// ==========================================

export const components = {
  // Button (16px radius)
  button: {
    borderRadius: borderRadius.xl,
    fontWeight: typography.fontWeight.medium,
    transition: `all ${transitions.duration.normal} ${transitions.easing.easeInOut}`,
    sizes: {
      sm: {
        height: '2rem',      // 32px
        paddingX: spacing[3],
        fontSize: typography.fontSize.sm,
      },
      md: {
        height: '2.5rem',    // 40px
        paddingX: spacing[4],
        fontSize: typography.fontSize.sm,
      },
      lg: {
        height: '3rem',      // 48px
        paddingX: spacing[6],
        fontSize: typography.fontSize.base,
      },
    },
  },

  // Input (16px radius, 2px border)
  input: {
    borderRadius: borderRadius.xl,
    borderWidth: '2px',
    height: '2.5rem',        // 40px
    paddingX: spacing[3],
    fontSize: typography.fontSize.sm,
    transition: `all ${transitions.duration.normal} ${transitions.easing.easeInOut}`,
  },

  // Card (24px radius)
  card: {
    borderRadius: borderRadius['2xl'],
    borderWidth: '2px',
    padding: spacing[6],
    shadow: shadows.card,
    shadowHover: shadows.cardHover,
  },

  // Avatar
  avatar: {
    borderRadius: borderRadius.full,
    sizes: {
      xs: '1.5rem',   // 24px
      sm: '2rem',     // 32px
      md: '2.5rem',   // 40px
      lg: '3rem',     // 48px
      xl: '4rem',     // 64px
    },
  },

  // Badge (16px radius)
  badge: {
    borderRadius: borderRadius.xl,
    borderWidth: '2px',
    paddingX: spacing[3],
    paddingY: spacing[1],
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.medium,
  },

  // Modal (24px radius)
  modal: {
    borderRadius: borderRadius['2xl'],
    shadow: shadows.modal,
    sizes: {
      sm: '24rem',    // 384px
      md: '28rem',    // 448px
      lg: '32rem',    // 512px
      xl: '36rem',    // 576px
      full: '100%',
    },
  },

  // Sidebar
  sidebar: {
    width: '16rem',          // 256px
    collapsedWidth: '4.5rem', // 72px
  },
} as const;

// ==========================================
// ACCESSIBILITY
// ==========================================

export const a11y = {
  // Focus ring (Brand Green #12722E @ 20%)
  focusRing: '0 0 0 4px rgba(18, 114, 46, 0.2)',

  // Minimum touch target size (WCAG 2.1)
  minTouchTarget: '44px',

  // Minimum contrast ratios
  contrast: {
    aa: 4.5,      // Normal text
    aaLarge: 3,   // Large text (18px+ or 14px+ bold)
    aaa: 7,       // Enhanced
  },
} as const;

// ==========================================
// EXPORT ALL
// ==========================================

export const designSystem = {
  colors,
  typography,
  headings,
  spacing,
  borderRadius,
  shadows,
  transitions,
  zIndex,
  breakpoints,
  components,
  a11y,
} as const;

export default designSystem;
