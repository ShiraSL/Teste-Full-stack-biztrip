import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Select } from './Select'

const meta = {
  title: 'Componentes/Select',
  component: Select,
  args: {
    value: 'hotel',
    options: [
      { value: 'hotel', label: 'Hotel' },
      { value: 'airway', label: 'Aéreo' },
      { value: 'road', label: 'Rodoviário' },
    ],
    onValueChange: () => undefined,
    'aria-label': 'Tipo de serviço',
  },
  render: function Render(args) {
    const [value, setValue] = useState(args.value)

    return <Select {...args} value={value} onValueChange={setValue} />
  },
} satisfies Meta<typeof Select>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Placeholder: Story = { args: { value: '', placeholder: 'Selecione' } }

export const Invalid: Story = { args: { value: '', placeholder: 'Selecione', 'aria-invalid': true } }

export const Disabled: Story = { args: { disabled: true } }
