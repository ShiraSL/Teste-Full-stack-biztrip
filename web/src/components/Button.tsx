import { styled } from '../styles/theme'

export const Button = styled('button', {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '$2',
  height: 48,
  padding: '0 $4',
  border: 0,
  borderRadius: '$md',
  fontWeight: '$semibold',
  whiteSpace: 'nowrap',
  cursor: 'pointer',
  transition: 'background-color 150ms',

  '&:focus-visible': { outline: '2px solid $colors$primary', outlineOffset: 2 },
  '&:disabled': { cursor: 'not-allowed', opacity: 0.5 },

  variants: {
    variant: {
      primary: {
        color: '$surface',
        backgroundColor: '$primary',
        '&:hover:not(:disabled)': { backgroundColor: '$primaryHover' },
      },
      secondary: {
        color: '$text',
        backgroundColor: '$background',
        '&:hover:not(:disabled)': { backgroundColor: '$border' },
      },
    },
    fullWidth: { true: { width: '100%' } },
  },
  defaultVariants: { variant: 'primary' },
})

export const IconButton = styled('button', {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
  width: 40,
  height: 40,
  border: 0,
  borderRadius: '$md',
  color: '$textMuted',
  backgroundColor: 'transparent',
  cursor: 'pointer',

  '&:hover:not(:disabled)': { color: '$primary', backgroundColor: '$primarySoft' },
  '&:focus-visible': { outline: '2px solid $colors$primary' },
  '&:disabled': { cursor: 'not-allowed', opacity: 0.5 },
})
