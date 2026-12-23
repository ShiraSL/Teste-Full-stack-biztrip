import * as RadixTooltip from '@radix-ui/react-tooltip'
import type { ReactNode } from 'react'
import { styled } from '../styles/theme'

const Content = styled(RadixTooltip.Content, {
  zIndex: '$popover',
  padding: '$1 $2',
  borderRadius: '$sm',
  color: '$surface',
  backgroundColor: '$text',
  fontSize: '$xs',
})

export function Tooltip({ label, children }: { label: string; children: ReactNode }) {
  return (
    <RadixTooltip.Root>
      <RadixTooltip.Trigger asChild>{children}</RadixTooltip.Trigger>
      <RadixTooltip.Portal>
        <Content sideOffset={4}>{label}</Content>
      </RadixTooltip.Portal>
    </RadixTooltip.Root>
  )
}
