import { createStitches } from '@stitches/react'

/** Cores medidas em docs/wireframes. */
export const { styled, css, globalCss, keyframes, theme } = createStitches({
  theme: {
    colors: {
      primary: '#0064c5',
      primaryHover: '#0053a3',
      primarySoft: '#e0f0ff',
      required: '#c36700',
      surface: '#ffffff',
      background: '#f0f2f5',
      text: '#141a1f',
      textStrong: '#475a6b',
      textMuted: '#66829c',
      placeholder: '#808080',
      border: '#c2ccd6',
      danger: '#c62828',
      dangerSoft: '#fdecec',
      success: '#1b7f4b',
      overlay: 'rgba(20, 26, 31, 0.2)',
    },
    fonts: {
      body: "'Inter Variable', system-ui, sans-serif",
    },
    fontSizes: { xs: '12px', sm: '14px', md: '16px', lg: '24px' },
    fontWeights: { regular: 400, medium: 500, semibold: 600, bold: 700 },
    space: {
      1: '4px',
      2: '8px',
      3: '12px',
      4: '16px',
      5: '20px',
      6: '24px',
      7: '32px',
      8: '40px',
      9: '48px',
      10: '56px',
      11: '64px',
      12: '80px',
    },
    radii: { sm: '4px', md: '8px', lg: '12px', full: '999px' },
    shadows: {
      card: '0 8px 24px rgba(20, 26, 31, 0.08)',
      popover: '0 8px 24px rgba(20, 26, 31, 0.16)',
    },
    zIndices: { bar: 10, overlay: 20, modal: 30, popover: 40, toast: 50 },
  },
  media: {
    mobile: '(max-width: 639px)',
    tablet: '(max-width: 1023px)',
    reducedMotion: '(prefers-reduced-motion: reduce)',
  },
})
