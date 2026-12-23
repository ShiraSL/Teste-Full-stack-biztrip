import type { Meta, StoryObj } from '@storybook/react-vite'
import { Input } from './Input'

const meta = {
  title: 'Componentes/Input',
  component: Input,
  args: { 'aria-label': 'Exemplo', placeholder: 'Buscar credencial' },
} satisfies Meta<typeof Input>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Tall: Story = { args: { tall: true, placeholder: 'Altura usada no modal' } }

export const Invalid: Story = { args: { 'aria-invalid': true, defaultValue: 'nao-e-url' } }

export const Disabled: Story = { args: { disabled: true } }
