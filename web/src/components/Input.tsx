import { styled } from '../styles/theme'

export const Input = styled('input', {
  width: '100%',
  height: 52,
  padding: '0 $4',
  border: '1px solid $border',
  borderRadius: '$md',
  color: '$text',
  backgroundColor: '$surface',

  '&::placeholder': { color: '$placeholder', opacity: 1 },
  '&:focus': { outline: '2px solid $colors$primary', outlineOffset: -1 },
  '&[aria-invalid="true"]': { borderColor: '$danger' },

  variants: { tall: { true: { height: 60 } } },
})
