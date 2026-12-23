import type {
  Credential,
  CredentialPage,
  CredentialParameter,
  PaginationMeta,
  Provider,
  ProviderParameters,
  User,
} from '../api/types'

export const user: User = { uuid: 'user-1', name: 'Usuário Teste', email: 'teste@biztrip.com.br' }

export const providers: Provider[] = [
  makeProvider({ uuid: 'provider-hotel', name: 'Hotel Prime', service_type: 'hotel' }),
  makeProvider({ uuid: 'provider-air', name: 'Voa Brasil', service_type: 'airway' }),
]

export function makeProvider(overrides: Partial<Provider> = {}): Provider {
  return {
    uuid: 'provider-1',
    name: 'Fornecedor',
    slug: 'fornecedor',
    logo: 'https://example.com/logo.png',
    service_type: 'hotel',
    active: true,
    ...overrides,
  }
}

export function makeCredential(overrides: Partial<Credential> = {}): Credential {
  return {
    credential_uuid: 'credential-1',
    description: 'Conta principal',
    service_type: 'hotel',
    active: true,
    provider: makeProvider({ name: 'Hotel Prime' }),
    credential_values: [],
    ...overrides,
  }
}

export function makePage(data: Credential[], meta: Partial<PaginationMeta> = {}): CredentialPage {
  return { data, meta: { current_page: 1, last_page: 1, per_page: 10, total: data.length, ...meta } }
}

export function makeParameter(overrides: Partial<CredentialParameter> = {}): CredentialParameter {
  return {
    uuid: 'param-1',
    title: 'API Key',
    description: 'Chave de acesso',
    input_type: 'text',
    required: true,
    ...overrides,
  }
}

export const hotelParameters = {
  apiKey: makeParameter({ uuid: 'hotel-key', title: 'API Key' }),
  secret: makeParameter({ uuid: 'hotel-secret', title: 'Secret', input_type: 'password' }),
  callback: makeParameter({ uuid: 'hotel-url', title: 'URL de callback', input_type: 'url', required: false }),
}

export const providerParameters: Record<string, ProviderParameters> = {
  'provider-hotel': { service_types: ['hotel'], parameters: Object.values(hotelParameters) },
  'provider-air': {
    service_types: ['airway', 'hotel'],
    parameters: [
      makeParameter({ uuid: 'air-user', title: 'Usuário' }),
      makeParameter({ uuid: 'air-pass', title: 'Senha', input_type: 'password' }),
      makeParameter({ uuid: 'air-code', title: 'Código da agência', input_type: 'number' }),
    ],
  },
}
