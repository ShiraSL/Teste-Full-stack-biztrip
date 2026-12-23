import type { Meta, StoryObj } from '@storybook/react-vite'
import { makeCredential } from '../../test/fixtures'
import { CredentialCard } from './CredentialCard'

const meta = {
  title: 'Credenciais/CredentialCard',
  component: CredentialCard,
  args: {
    credential: makeCredential(),
    onActiveChange: () => undefined,
    onEdit: () => undefined,
  },
} satisfies Meta<typeof CredentialCard>

export default meta
type Story = StoryObj<typeof meta>

export const Hotel: Story = {}

export const Airway: Story = { args: { credential: makeCredential({ service_type: 'airway' }) } }

export const Road: Story = { args: { credential: makeCredential({ service_type: 'road' }) } }

export const Rental: Story = { args: { credential: makeCredential({ service_type: 'rental' }) } }

/** Tipo cadastrado só no banco: usa o ícone genérico, sem exigir código. */
export const UnknownServiceType: Story = { args: { credential: makeCredential({ service_type: 'cruzeiro' }) } }

export const Inactive: Story = { args: { credential: makeCredential({ active: false }) } }

export const Updating: Story = { args: { isUpdating: true } }
