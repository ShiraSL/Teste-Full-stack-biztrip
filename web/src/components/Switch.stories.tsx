import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Switch } from './Switch'

const meta = {
  title: 'Componentes/Switch',
  component: Switch,
  args: { checked: true, onCheckedChange: () => undefined, 'aria-label': 'Credencial ativa' },
  render: function Render(args) {
    const [checked, setChecked] = useState(args.checked)

    return <Switch {...args} checked={checked} onCheckedChange={setChecked} />
  },
} satisfies Meta<typeof Switch>

export default meta
type Story = StoryObj<typeof meta>

export const Active: Story = {}

export const Inactive: Story = { args: { checked: false } }

export const Disabled: Story = { args: { disabled: true } }
