import { object, string, type ObjectSchema, type Schema } from 'yup'
import type {
  CreateCredentialPayload,
  Credential,
  CredentialParameter,
  InputType,
  UpdateCredentialPayload,
} from '../../api/types'
import { isCnpj } from './cnpj'

export interface CredentialFormValues {
  provider: string
  description: string
  service_type: string
  /** Valores dinâmicos, indexados por DynamicFormField.key. */
  values: Record<string, string>
}

export interface DynamicFormField {
  /** UUID do parâmetro na criação e do valor (`credential_values`) na edição. */
  key: string
  parameter: CredentialParameter
  /** Já existe um segredo salvo: deixar o campo vazio o mantém. */
  hasStoredSecret: boolean
}

export function fieldsFromParameters(parameters: CredentialParameter[]): DynamicFormField[] {
  return parameters.map((parameter) => ({ key: parameter.uuid, parameter, hasStoredSecret: false }))
}

export function fieldsFromCredential(credential: Credential): DynamicFormField[] {
  return credential.credential_values.map(({ uuid, value, parameter }) => ({
    key: uuid,
    parameter,
    hasStoredSecret: parameter.input_type === 'password' && value !== null,
  }))
}

export function initialValues(credential?: Credential): CredentialFormValues {
  return {
    provider: credential?.provider.uuid ?? '',
    description: credential?.description ?? '',
    service_type: credential?.service_type ?? '',
    values: Object.fromEntries(
      (credential?.credential_values ?? []).map(({ uuid, value, parameter }) => [
        uuid,
        // O segredo salvo nunca vai para o campo; a API só devolve a máscara.
        parameter.input_type === 'password' ? '' : (value ?? ''),
      ]),
    ),
  }
}

/** Equivale ao is_numeric do PHP, usado pela API. */
const NUMERIC = /^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@.]+$/

function isHttpUrl(value: string): boolean {
  try {
    return ['http:', 'https:'].includes(new URL(value).protocol) && /^https?:\/\//i.test(value)
  } catch {
    return false
  }
}

const FORMAT_RULES: Record<InputType, { isValid: (value: string) => boolean; description: string } | null> = {
  text: null,
  password: null,
  number: { isValid: (value) => NUMERIC.test(value), description: 'um número válido' },
  email: { isValid: (value) => EMAIL.test(value), description: 'um e-mail válido' },
  url: { isValid: isHttpUrl, description: 'uma URL válida, com http:// ou https://' },
  cnpj: { isValid: isCnpj, description: 'um CNPJ válido' },
}

function valueSchema({ parameter, hasStoredSecret }: DynamicFormField): Schema<string> {
  const { title, required, input_type: inputType } = parameter
  const format = FORMAT_RULES[inputType]

  return string()
    .ensure()
    .test('required', `O campo ${title} é obrigatório.`, (value) => !required || hasStoredSecret || value.trim() !== '')
    .test(
      'format',
      `O campo ${title} deve ser ${format?.description}.`,
      (value) => !format || value.trim() === '' || format.isValid(value.trim()),
    )
}

export function buildDynamicSchema(fields: DynamicFormField[]): ObjectSchema<CredentialFormValues> {
  return object({
    provider: string().required('Selecione o fornecedor.'),
    description: string()
      .trim()
      .required('Informe o nome da credencial.')
      .max(255, 'O nome da credencial não pode ter mais de 255 caracteres.'),
    service_type: string().required('Selecione o tipo de serviço.'),
    values: object(Object.fromEntries(fields.map((field) => [field.key, valueSchema(field)]))),
  }) as ObjectSchema<CredentialFormValues>
}

const isFilled = (value: string | undefined): value is string => value !== undefined && value.trim() !== ''

const valueOrNull = (value: string | undefined): string | null => (isFilled(value) ? value : null)

/** `sentKeys` segue a ordem enviada, para localizar o campo de um erro como `parameters.0.value`. */
interface Submission<Payload> {
  payload: Payload
  sentKeys: string[]
}

export function toCreateSubmission(
  { description, service_type, values }: CredentialFormValues,
  fields: DynamicFormField[],
): Submission<CreateCredentialPayload> {
  const sentKeys = fields.map(({ key }) => key)

  return {
    sentKeys,
    payload: {
      description,
      service_type,
      parameters: sentKeys.map((key) => ({ credential_parameter_uuid: key, value: valueOrNull(values[key]) })),
    },
  }
}

export function toUpdateSubmission(
  { description, service_type, values }: CredentialFormValues,
  fields: DynamicFormField[],
): Submission<UpdateCredentialPayload> {
  const sentKeys = fields
    .filter(({ key, hasStoredSecret }) => !hasStoredSecret || isFilled(values[key]))
    .map(({ key }) => key)

  return {
    sentKeys,
    payload: {
      description,
      service_type,
      credentials: sentKeys.map((uuid) => ({ uuid, value: valueOrNull(values[uuid]) })),
    },
  }
}

type FormErrorPath = 'description' | 'service_type' | `values.${string}`

/** Traduz as chaves do `422` da API para os campos do formulário. */
export function mapApiErrors(errors: Record<string, string[]>, sentKeys: string[]) {
  const fieldErrors: { path: FormErrorPath; message: string }[] = []
  const otherMessages: string[] = []

  for (const [apiKey, messages] of Object.entries(errors)) {
    const message = messages[0] ?? 'Valor inválido.'
    const index = /^(?:parameters|credentials)\.(\d+)\./.exec(apiKey)?.[1]
    const key = index === undefined ? undefined : sentKeys[Number(index)]

    if (apiKey === 'description' || apiKey === 'service_type') {
      fieldErrors.push({ path: apiKey, message })
    } else if (key !== undefined) {
      fieldErrors.push({ path: `values.${key}`, message })
    } else {
      otherMessages.push(...messages)
    }
  }

  return { fieldErrors, otherMessages }
}
