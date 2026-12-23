export type InputType = 'text' | 'password' | 'number' | 'email' | 'url' | 'cnpj'

export interface User {
  uuid: string
  name: string
  email: string
}

export interface LoginResponse {
  token: { type: 'Bearer'; value: string; created_at: string }
  user: User
}

export interface Provider {
  uuid: string
  name: string
  slug: string
  logo: string
  service_type: string
  active: boolean
}

export interface CredentialParameter {
  uuid: string
  title: string
  description: string
  input_type: InputType
  required: boolean
}

export interface CredentialValue {
  uuid: string
  name: string
  value: string | null
  parameter: CredentialParameter
}

export interface Credential {
  credential_uuid: string
  description: string
  service_type: string
  active: boolean
  provider: Provider
  credential_values: CredentialValue[]
}

export interface PaginationMeta {
  current_page: number
  last_page: number
  per_page: number
  total: number
}

export interface CredentialPage {
  data: Credential[]
  meta: PaginationMeta
}

export interface CredentialFilters {
  name: string
  provider: string
  page: number
}

export interface ProviderParameters {
  service_types: string[]
  parameters: CredentialParameter[]
}

export interface CreateCredentialPayload {
  description: string
  service_type: string
  parameters: { credential_parameter_uuid: string; value: string | null }[]
}

export interface UpdateCredentialPayload {
  description: string
  service_type: string
  /** `uuid` é o de `credential_values`, não o do parâmetro. */
  credentials: { uuid: string; value: string | null }[]
}
