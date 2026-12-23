import type { Meta, StoryObj } from '@storybook/react-vite'
import { PasswordInput } from './PasswordInput'

const meta = {
  title: 'Componentes/PasswordInput',
  component: PasswordInput,
  args: { fieldName: 'senha', 'aria-label': 'Senha', defaultValue: 'exemplo' },
} satisfies Meta<typeof PasswordInput>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const StoredValue: Story = {
  args: { hasStoredValue: true, defaultValue: '', placeholder: '••••••••' },
}

export const Invalid: Story = { args: { 'aria-invalid': true, defaultValue: '' } }
