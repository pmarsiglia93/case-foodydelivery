import axios, { AxiosError } from 'axios'
import type { ApiErrorResponse } from '../types'

export const TOKEN_STORAGE_KEY = 'foody.token'
export const USER_STORAGE_KEY = 'foody.user'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:8080',
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY)
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    const isAuthRoute = error.config?.url?.startsWith('/api/auth')
    // Token expirado ou ausente: encerra a sessao local e volta para o login.
    // As rotas de auth ficam de fora porque ali o 401 significa credencial errada.
    if (error.response?.status === 401 && !isAuthRoute) {
      localStorage.removeItem(TOKEN_STORAGE_KEY)
      localStorage.removeItem(USER_STORAGE_KEY)
      if (window.location.pathname !== '/login') {
        window.location.assign('/login')
      }
    }
    return Promise.reject(error)
  },
)

export function extractErrorMessage(error: unknown, fallback = 'Nao foi possivel completar a operacao'): string {
  if (axios.isAxiosError<ApiErrorResponse>(error)) {
    const data = error.response?.data
    if (data?.fields?.length) {
      return data.fields.map((field) => field.message).join('. ')
    }
    if (data?.message) {
      return data.message
    }
    if (!error.response) {
      return 'Nao foi possivel falar com o servidor. Verifique se a API esta no ar.'
    }
  }
  return fallback
}
