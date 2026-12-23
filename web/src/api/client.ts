import { readSession } from './session'

const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api/v1'

export class ApiError extends Error {
  constructor(
    message: string,
    /** 0 quando a API não respondeu. */
    readonly status: number,
    readonly errors: Record<string, string[]> = {},
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

type UnauthorizedListener = () => void

let onUnauthorized: UnauthorizedListener | null = null

/** Registra o que fazer quando a API recusa o token de uma sessão aberta. */
export function setUnauthorizedListener(listener: UnauthorizedListener | null): void {
  onUnauthorized = listener
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH'
  body?: unknown
  query?: Record<string, string | number | undefined>
  signal?: AbortSignal
}

export async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, query = {}, signal } = options
  const token = readSession()?.token
  const params = new URLSearchParams()

  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== '') {
      params.set(key, String(value))
    }
  }

  const queryString = params.size > 0 ? `?${params}` : ''
  let response: Response

  try {
    response = await fetch(`${BASE_URL}${path}${queryString}`, {
      method,
      signal,
      headers: {
        Accept: 'application/json',
        ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch (error) {
    if (signal?.aborted) {
      throw error
    }

    throw new ApiError('Não foi possível conectar à API. Verifique sua conexão e tente novamente.', 0)
  }

  if (response.ok) {
    return (response.status === 204 ? undefined : await response.json()) as T
  }

  if (response.status === 401 && token && token === readSession()?.token) {
    onUnauthorized?.()
  }

  throw await toApiError(response)
}

async function toApiError(response: Response): Promise<ApiError> {
  const payload = (await response.json().catch(() => null)) as {
    message?: string
    errors?: Record<string, string[]>
  } | null

  if (response.status === 429) {
    return new ApiError('Muitas tentativas seguidas. Aguarde um minuto e tente novamente.', 429)
  }

  if (response.status >= 500) {
    return new ApiError('A API encontrou um erro inesperado. Tente novamente em instantes.', response.status)
  }

  return new ApiError(
    payload?.message ?? 'Não foi possível concluir a operação.',
    response.status,
    payload?.errors,
  )
}

export function errorMessage(error: unknown): string {
  return error instanceof ApiError ? error.message : 'Ocorreu um erro inesperado. Tente novamente.'
}
