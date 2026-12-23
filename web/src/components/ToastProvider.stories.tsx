import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from './Button'
import { ToastProvider } from './ToastProvider'
import { useToast } from './toastContext'

function ToastButton({ kind, message }: { kind: 'success' | 'error'; message: string }) {
  const toast = useToast()

  return <Button onClick={() => toast[kind](message)}>Mostrar aviso</Button>
}

const meta = {
  title: 'Componentes/Toast',
  component: ToastProvider,
} satisfies Meta<typeof ToastProvider>

export default meta
type Story = StoryObj<typeof meta>

export const Success: Story = {
  args: { children: <ToastButton kind="success" message="Credencial criada." /> },
}

export const Failure: Story = {
  args: { children: <ToastButton kind="error" message="Não foi possível concluir a operação." /> },
}
