export interface ChatAnswer {
  answer: string
  capability: string
  goto: string | null
  whatsappSent?: boolean
  source?: string
}

export interface ChatPayload {
  message: string
  date?: string
  history?: { role: 'user' | 'assistant'; content: string }[]
}

import axios from 'axios'

const API_BASE_URL = `${(import.meta.env.VITE_API_URL || '')}/api/v1`

/**
 * ChatService: conecta el widget de Dulce IA con el endpoint real del backend
 * `POST /api/v1/chat` (protegido por el mismo auth del panel). La respuesta
 * trae los datos REALES del sistema (nunca inventados) redactados por la IA
 * generativa (DeepSeek) con fallback local.
 */
export class ChatService {
  static async sendChat (message: string, history: ChatPayload['history'] = []): Promise<ChatAnswer> {
    try {
      const token = localStorage.getItem('token')
      const refreshToken = localStorage.getItem('refresh_token')

      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      }

      if (token) {
        headers['Authorization'] = `Bearer ${token}`
      }

      if (refreshToken) {
        headers['X-Refresh-Token'] = refreshToken
      }

      const payload: ChatPayload = { message, history }

      const response = await axios.post<{
        code: string
        message: string
        data: ChatAnswer
      }>(`${API_BASE_URL}/chat`, payload, { headers })

      if (response.data?.code === 'OPERATION_SUCCESSFUL' && response.data?.data) {
        return response.data.data
      }

      return {
        answer: 'Disculpa, no pude procesar tu consulta. Inténtalo de nuevo.',
        capability: 'NO_SOPORTADO',
        goto: null,
      }
    } catch (error) {
      console.error('Error en Dulce IA:', error)
      return {
        answer: 'Hola, soy Dulce IA. Parece que hay un problema de conexión. ' +
          'Verifica que hayas iniciado sesión y vuelve a intentar tu consulta.',
        capability: 'NO_SOPORTADO',
        goto: null,
      }
    }
  }
}
