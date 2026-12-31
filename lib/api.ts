

import { requestTurnstile } from './turnstile'
export const API_BASE_URL = '/api/proxy'

export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const captchaActions: Record<string, string> = {
    '/v1/auth/login/request-code': 'login', '/v1/auth/login/verify-code': 'login_verify',
    '/v1/auth/signup/request-code': 'signup',
    '/v1/payment/create': 'charge',
  }
  const action = captchaActions[endpoint.split('?')[0]]
  if (action && options.method?.toUpperCase() === 'POST' && typeof window !== 'undefined') {
    const token = await requestTurnstile(action)
    if (token) options = { ...options, body: JSON.stringify({ ...JSON.parse(String(options.body || '{}')), turnstileToken: token }) }
  }
  const url = `${API_BASE_URL}${endpoint}`

  const defaultHeaders: HeadersInit = {
    'Content-Type': 'application/json',
  }

  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token')
    if (token) {
      defaultHeaders['Authorization'] = `Bearer ${token}`
    }
  }

  const config: RequestInit = {
    ...options,
    headers: {
      ...defaultHeaders,
      ...options.headers,
    },
  }

  try {

    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 30000)

    const response = await fetch(url, {
      ...config,
      signal: controller.signal,
    })

    clearTimeout(timeoutId)

    if (response.status === 204) {
      return {} as T
    }

    let data
    try {
      data = await response.json()
    } catch (jsonError) {
      if (!response.ok) {
        const error = new Error(
          `Erro na requisição: ${response.statusText}`
        ) as Error & { status?: number; response?: Response }
        error.status = response.status
        error.response = response
        throw error
      }
      return {} as T
    }

    if (!response.ok) {
      const error = new Error(
        data.error || data.message || `Erro na requisição: ${response.statusText}`
      ) as Error & { status?: number; response?: Response; [key: string]: any }
      error.status = response.status
      error.response = response

      Object.keys(data).forEach((key) => {
        if (key !== 'error' && key !== 'message') {
          ;(error as any)[key] = data[key]
        }
      })

      throw error
    }

    return data
  } catch (error) {
    if (error instanceof Error) {

      if (error.name === 'AbortError') {
        const timeoutError = new Error(
          'Tempo de espera esgotado. O servidor pode estar indisponível.'
        ) as Error & { status?: number }
        timeoutError.status = 0
        throw timeoutError
      }

      if (
        error.message.includes('Failed to fetch') ||
        error.message.includes('NetworkError') ||
        error.message.includes('Network request failed') ||
        error.message.includes('ECONNREFUSED') ||
        error.message.includes('ERR_CONNECTION_REFUSED') ||
        error.message.includes('ERR_NETWORK_CHANGED')
      ) {
        const networkError = new Error(
          'Servidor indisponível. Verifique sua conexão.'
        ) as Error & { status?: number }
        networkError.status = 0
        throw networkError
      }

      throw error
    }
    throw new Error('Erro desconhecido na requisição')
  }
}

export function apiGet<T>(endpoint: string): Promise<T> {
  return apiRequest<T>(endpoint, { method: 'GET' })
}

export function apiPost<T>(endpoint: string, body?: unknown): Promise<T> {
  let headers: Record<string, string> | undefined
  let operation: string | undefined
  if ((endpoint.endsWith('/adjust-balance') || endpoint.endsWith('/assign-provider-balance')) && typeof window !== 'undefined') {
    operation = `adjust:${endpoint}:${JSON.stringify(body)}`
    const key = sessionStorage.getItem(operation) || crypto.randomUUID()
    sessionStorage.setItem(operation, key)
    headers = { 'Idempotency-Key': key }
  }
  return apiRequest<T>(endpoint, {
    method: 'POST',
    headers,
    body: body ? JSON.stringify(body) : undefined,
  }).then(result => {
    if (operation) sessionStorage.removeItem(operation)
    return result
  })
}

export function apiPut<T>(endpoint: string, body?: unknown): Promise<T> {
  return apiRequest<T>(endpoint, {
    method: 'PUT',
    body: body ? JSON.stringify(body) : undefined,
  })
}

export function apiDelete<T>(endpoint: string, body?: unknown): Promise<T> {
  return apiRequest<T>(endpoint, {
    method: 'DELETE',
    body: body ? JSON.stringify(body) : undefined,
  })
}

export async function apiUpload<T>(
  endpoint: string,
  file: File,
  fieldName: string = 'file'
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`

  const formData = new FormData()
  formData.append(fieldName, file)

  const defaultHeaders: HeadersInit = {}

  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token')
    if (token) {
      defaultHeaders['Authorization'] = `Bearer ${token}`
    }
  }

  const config: RequestInit = {
    method: 'PUT',
    headers: defaultHeaders,
    body: formData,
  }

  try {
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 30000)

    const response = await fetch(url, {
      ...config,
      signal: controller.signal,
    })

    clearTimeout(timeoutId)

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.error || `Erro na requisição: ${response.statusText}`)
    }

    return data
  } catch (error) {
    if (error instanceof Error) {
      if (error.name === 'AbortError') {
        throw new Error('Tempo de espera esgotado. O servidor pode estar indisponível.')
      }

      if (
        error.message.includes('Failed to fetch') ||
        error.message.includes('NetworkError') ||
        error.message.includes('Network request failed') ||
        error.message.includes('ECONNREFUSED') ||
        error.message.includes('ERR_CONNECTION_REFUSED') ||
        error.message.includes('ERR_NETWORK_CHANGED')
      ) {
        throw new Error('Servidor indisponível. Verifique sua conexão.')
      }

      throw error
    }
    throw new Error('Erro desconhecido na requisição')
  }
}
