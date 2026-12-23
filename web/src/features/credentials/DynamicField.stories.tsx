import type { Meta, StoryObj } from '@storybook/react-vite'
import type { CredentialParameter } from '../../api/types'
import { makeParameter } from '../../test/fixtures'
import type { DynamicFormField } from './credentialForm'
import { DynamicField } from './DynamicField'

function makeField(parameter: Partial<CredentialParameter>, hasStoredSecret = false): DynamicFormField {
  return { key: 'exemplo', parameter: makeParameter(parameter), hasStoredSecret }
}

const meta = {
  title: 'Credenciais/DynamicField',
  component: DynamicField,
  args: {
    field: makeField({}),
    registration: {
      name: 'exemplo',
      ref: () => undefined,
      onChange: () => Promise.resolve(),
      onBlur: () => Promise.resolve(),
    },
  },
} satisfies Meta<typeof DynamicField>

export default meta
type Story = StoryObj<typeof meta>

export const Text: Story = {}

export const Password: Story = {
  args: { field: makeField({ title: 'Secret', description: 'Segredo da integração', input_type: 'password' }) },
}

export const StoredPassword: Story = {
  args: { field: makeField({ title: 'Secret', description: 'Segredo da integração', input_type: 'password' }, true) },
}

export const NumberWithError: Story = {
  args: {
    field: makeField({ title: 'Código da agência', description: 'Código numérico da agência', input_type: 'number' }),
    error: 'O campo Código da agência deve ser um número válido.',
  },
}

export const OptionalUrl: Story = {
  args: {
    field: makeField({
      title: 'URL de callback',
      description: 'Endereço que recebe as notificações',
      input_type: 'url',
      required: false,
    }),
  },
}

export const OptionalEmail: Story = {
  args: {
    field: makeField({
      title: 'E-mail de contato',
      description: 'E-mail para contato técnico',
      input_type: 'email',
      required: false,
    }),
  },
}

export const Cnpj: Story = {
  args: { field: makeField({ title: 'CNPJ', description: 'CNPJ da agência na locadora', input_type: 'cnpj' }) },
}
