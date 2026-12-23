import * as Dialog from '@radix-ui/react-dialog'
import { X } from 'lucide-react'
import type { ReactNode } from 'react'
import { styled } from '../styles/theme'
import { IconButton } from './Button'

const Overlay = styled(Dialog.Overlay, {
  position: 'fixed',
  inset: 0,
  zIndex: '$overlay',
  backgroundColor: '$overlay',
})

const Content = styled(Dialog.Content, {
  position: 'fixed',
  top: '50%',
  left: '50%',
  zIndex: '$modal',
  display: 'flex',
  flexDirection: 'column',
  width: 'min(742px, calc(100vw - 32px))',
  height: 'min(814px, calc(100dvh - 32px))',
  borderRadius: '$md',
  backgroundColor: '$surface',
  boxShadow: '$popover',
  outline: 'none',
  transform: 'translate(-50%, -50%)',

  '@mobile': { width: '100vw', height: '100dvh', borderRadius: 0 },
})

const Header = styled('div', {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  padding: '$6 $6 $6 $7',
  borderBottom: '1px solid $background',

  '& h2': { fontSize: '$lg', fontWeight: '$medium' },
  '@mobile': { padding: '$4' },
})

const CloseButton = styled(IconButton, {
  width: 48,
  height: 48,
  color: '$text',
  backgroundColor: '$background',
})

interface ModalProps {
  title: string
  onClose: () => void
  /** Impede que um clique fora descarte o que foi digitado. */
  keepOpenOnOutsideClick?: boolean
  children: ReactNode
}

export function Modal({ title, onClose, keepOpenOnOutsideClick = false, children }: ModalProps) {
  return (
    <Dialog.Root open onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Overlay />
        <Content
          aria-describedby={undefined}
          onInteractOutside={(event) => keepOpenOnOutsideClick && event.preventDefault()}
        >
          <Header>
            <Dialog.Title>{title}</Dialog.Title>
            <Dialog.Close asChild>
              <CloseButton aria-label="Fechar">
                <X size={18} aria-hidden />
              </CloseButton>
            </Dialog.Close>
          </Header>
          {children}
        </Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
