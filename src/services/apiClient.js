import { supabase } from '../lib/supabase'

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim().replace(/\/+$/, '')

export const isApiConfigured = Boolean(apiBaseUrl)

export class ApiError extends Error {
  constructor(message, status) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

export async function apiRequest(
  path,
  { method = 'GET', body, authenticated = false, requireAuth = false } = {},
) {
  if (!apiBaseUrl) {
    throw new Error('La API Rust no está configurada. Define VITE_API_BASE_URL.')
  }

  const headers = { Accept: 'application/json' }
  if (body !== undefined) headers['Content-Type'] = 'application/json'

  if (authenticated || requireAuth) {
    if (!supabase) {
      throw new Error('Supabase Auth no está configurado para esta sesión.')
    }
    const { data, error } = await supabase.auth.getSession()
    if (error) throw error
    const accessToken = data.session?.access_token
    if (!accessToken) throw new Error('Inicia sesión para continuar.')
    headers.Authorization = `Bearer ${accessToken}`
  }

  const response = await fetch(`${apiBaseUrl}${path}`, {
    method,
    headers,
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  })

  if (response.status === 204) return null

  const rawBody = await response.text()
  let payload = null
  if (rawBody) {
    try {
      payload = JSON.parse(rawBody)
    } catch {
      payload = null
    }
  }

  if (!response.ok) {
    throw new ApiError(
      payload?.error || `La API respondió con estado ${response.status}.`,
      response.status,
    )
  }

  return payload
}
