import { request } from './client'
import type {
  CreateCredentialPayload,
  Credential,
  CredentialFilters,
  CredentialPage,
  LoginResponse,
  Provider,
  ProviderParameters,
  UpdateCredentialPayload,
} from './types'

export function login(credentials: { email: string; password: string }): Promise<LoginResponse> {
  return request('/login', { method: 'POST', body: credentials })
}

export function logout(): Promise<void> {
  return request('/logout', { method: 'POST' })
}

export async function listProviders(signal?: AbortSignal): Promise<Provider[]> {
  const { data } = await request<{ data: Provider[] }>('/providers', { signal })

  return data
}

export async function getProviderParameters(providerUuid: string, signal?: AbortSignal): Promise<ProviderParameters> {
  const { data } = await request<{ data: ProviderParameters }>(`/credentials/providers/${providerUuid}/parameters`, {
    signal,
  })

  return data
}

export function createCredential(providerUuid: string, payload: CreateCredentialPayload): Promise<Credential> {
  return request(`/credentials/providers/${providerUuid}`, { method: 'POST', body: payload })
}

export function updateCredential(uuid: string, payload: UpdateCredentialPayload): Promise<Credential> {
  return request(`/credentials/${uuid}`, { method: 'PUT', body: payload })
}

export function listCredentials(filters: CredentialFilters, signal?: AbortSignal): Promise<CredentialPage> {
  return request('/credentials', { query: { ...filters }, signal })
}

export function setCredentialActive(uuid: string, active: boolean): Promise<void> {
  return request(`/credentials/${uuid}/${active ? 'active' : 'inactive'}`, { method: 'PATCH' })
}
