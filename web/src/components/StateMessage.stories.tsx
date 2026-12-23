import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from './Button'
import { StateMessage } from './StateMessage'

const meta = {
  title: 'Componentes/EmptyState',
  component: StateMessage,
} satisfies Meta<typeof StateMessage>

export default meta
type Story = StoryObj<typeof meta>

export const Empty: Story = {
  args: {
    title: 'Nenhuma credencial cadastrada',
    description: 'Cadastre a primeira credencial de um fornecedor para começar.',
    action: <Button>Criar credencial</Button>,
  },
}

export const NoResults: Story = {
  args: {
    title: 'Nenhuma credencial encontrada',
    description: 'Nenhum resultado para os filtros aplicados.',
    action: <Button>Limpar filtros</Button>,
  },
}

export const Error: Story = {
  args: {
    role: 'alert',
    title: 'Não foi possível carregar as credenciais',
    description: 'Não foi possível conectar à API. Verifique sua conexão e tente novamente.',
    action: <Button>Tentar novamente</Button>,
  },
}
