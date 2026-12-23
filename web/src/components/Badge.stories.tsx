import type { Meta, StoryObj } from '@storybook/react-vite'
import { Badge } from './Badge'

const meta = {
  title: 'Componentes/Badge',
  component: Badge,
} satisfies Meta<typeof Badge>

export default meta

export const Required: StoryObj<typeof meta> = { args: { children: 'Obrigatório' } }
