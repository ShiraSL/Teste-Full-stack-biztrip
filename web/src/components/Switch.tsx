import * as RadixSwitch from '@radix-ui/react-switch'
import { Check } from 'lucide-react'
import { styled } from '../styles/theme'

const Root = styled(RadixSwitch.Root, {
  flexShrink: 0,
  width: 48,
  height: 24,
  padding: 2,
  border: '2px solid $border',
  borderRadius: '$full',
  backgroundColor: '$background',
  cursor: 'pointer',
  transition: 'background-color 300ms ease, border-color 300ms ease, opacity 300ms ease',
  '@reducedMotion': { transition: 'none' },

  '&[data-state="checked"]': { borderColor: '$primary', backgroundColor: '$primarySoft' },
  '&:focus-visible': { outline: '2px solid $colors$primary', outlineOffset: 2 },
  '&:disabled': { cursor: 'wait', opacity: 0.6 },
})

const Thumb = styled(RadixSwitch.Thumb, {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: 16,
  height: 16,
  borderRadius: '$full',
  color: 'transparent',
  backgroundColor: '$textMuted',
  transition: 'transform 300ms ease, background-color 300ms ease, color 300ms ease',
  '@reducedMotion': { transition: 'none' },

  '&[data-state="checked"]': {
    color: '$surface',
    backgroundColor: '$primary',
    transform: 'translateX(24px)',
  },
})

interface SwitchProps {
  checked: boolean
  onCheckedChange: (checked: boolean) => void
  disabled?: boolean
  'aria-label': string
}

export function Switch(props: SwitchProps) {
  return (
    <Root {...props}>
      <Thumb>
        <Check size={10} strokeWidth={3} aria-hidden />
      </Thumb>
    </Root>
  )
}
