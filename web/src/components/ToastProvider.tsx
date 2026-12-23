import * as RadixToast from '@radix-ui/react-toast'
import { CircleAlert, CircleCheck, X } from 'lucide-react'
import { useCallback, useMemo, useRef, useState, type ReactNode } from 'react'
import { styled } from '../styles/theme'
import { IconButton } from './Button'
import { ToastContext, type ToastApi } from './toastContext'

const Viewport = styled(RadixToast.Viewport, {
  position: 'fixed',
  // Acima do rodapé, para não cobrir as ações do cabeçalho.
  bottom: 96,
  right: '$space$4',
  zIndex: '$toast',
  display: 'flex',
  flexDirection: 'column',
  gap: '$2',
  width: 'min(400px, calc(100vw - 32px))',
  margin: 0,
  padding: 0,
  outline: 'none',
})

const Root = styled(RadixToast.Root, {
  display: 'flex',
  alignItems: 'center',
  gap: '$3',
  padding: '$2 $2 $2 $4',
  borderRadius: '$md',
  borderLeft: '4px solid',
  backgroundColor: '$surface',
  boxShadow: '$popover',

  '& > svg': { flexShrink: 0 },

  variants: {
    kind: {
      success: { borderColor: '$success', '& > svg': { color: '$success' } },
      error: { borderColor: '$danger', '& > svg': { color: '$danger' } },
    },
  },
})

const Message = styled(RadixToast.Description, { flex: 1, fontSize: '$sm' })

/** Mais que isso cobre o formulário no celular. */
const MAX_VISIBLE = 2

interface ToastItem {
  id: number
  kind: 'success' | 'error'
  message: string
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([])
  const nextId = useRef(0)

  const add = useCallback((kind: ToastItem['kind'], message: string) => {
    nextId.current += 1
    const id = nextId.current
    setToasts((current) => [...current.slice(1 - MAX_VISIBLE), { id, kind, message }])
  }, [])

  const api = useMemo<ToastApi>(
    () => ({
      success: (message) => add('success', message),
      error: (message) => add('error', message),
    }),
    [add],
  )

  const remove = (id: number) => setToasts((current) => current.filter((toast) => toast.id !== id))

  return (
    <ToastContext.Provider value={api}>
      <RadixToast.Provider label="Notificação" swipeDirection="right" duration={5000}>
        {children}
        {toasts.map(({ id, kind, message }) => (
          <Root key={id} kind={kind} onOpenChange={(open) => !open && remove(id)}>
            {kind === 'success' ? <CircleCheck size={20} aria-hidden /> : <CircleAlert size={20} aria-hidden />}
            <Message>{message}</Message>
            <RadixToast.Close asChild>
              <IconButton aria-label="Fechar notificação">
                <X size={16} aria-hidden />
              </IconButton>
            </RadixToast.Close>
          </Root>
        ))}
        <Viewport label="Notificações ({hotkey})" />
      </RadixToast.Provider>
    </ToastContext.Provider>
  )
}
