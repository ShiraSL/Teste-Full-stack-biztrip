import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Button } from './Button'
import { Modal } from './Modal'

const meta = {
  title: 'Componentes/Modal',
  component: Modal,
  args: { title: 'Nova credencial', onClose: () => undefined, children: 'Conteúdo do modal' },
  render: function Render(args) {
    const [open, setOpen] = useState(false)

    return (
      <>
        <Button onClick={() => setOpen(true)}>Abrir modal</Button>
        {open && <Modal {...args} onClose={() => setOpen(false)} />}
      </>
    )
  },
} satisfies Meta<typeof Modal>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const KeepOpenOnOutsideClick: Story = { args: { keepOpenOnOutsideClick: true } }
