import type { Meta, StoryObj } from '@storybook/react-vite'
import { CirclePlus } from 'lucide-react'
import { Button } from './Button'

const meta = {
  title: 'Componentes/Button',
  component: Button,
  args: { children: 'Adicionar' },
} satisfies Meta<typeof Button>

export default meta
type Story = StoryObj<typeof meta>

export const Primary: Story = {}

export const Secondary: Story = { args: { variant: 'secondary', children: 'Cancelar' } }

export const WithIcon: Story = {
  args: {
    children: (
      <>
        <CirclePlus size={16} aria-hidden />
        Nova credencial
      </>
    ),
  },
}

export const Disabled: Story = { args: { disabled: true } }
