import axios from 'axios'
import { Environments } from '../environments'

export interface WhatsAppSender {
  send: (to: string, text: string) => Promise<boolean>
}

/**
 * Cliente ligero para enviar mensajes de texto por WhatsApp usando
 * Evolution API (self-hosted, Docker): `POST /message/sendText/{instance}`.
 *
 * El número destino se normaliza al formato E.164 sin "+" (lenguaje común de
 * Evolution API), con código de país pegado al número local. Si el envío está
 * deshabilitado (WHATSAPP_ENABLED=false) o falta configuración, es un no-op
 * que devuelve false para que la respuesta del chat nunca se rompa.
 */
export class WhatsAppClient implements WhatsAppSender {
  private normalizeNumber (to: string): string {
    const digits = to.replace(/\D/g, '')
    if (digits.length === 9) {
      return `51${digits}`
    }
    if (digits.startsWith('51') && digits.length === 11) {
      return digits
    }
    return digits
  }

  public async send (to: string, text: string): Promise<boolean> {
    if (
      !Environments.WHATSAPP_ENABLED ||
      !Environments.WHATSAPP_EVOLUTION_URL ||
      !text.trim()
    ) {
      return false
    }

    const number = this.normalizeNumber(to)

    if (!number) {
      return false
    }

    const url = `${Environments.WHATSAPP_EVOLUTION_URL.replace(/\/+$/, '')}/message/sendText/${Environments.WHATSAPP_EVOLUTION_INSTANCE}`

    try {
      const response = await axios.post(
        url,
        {
          number,
          text,
          delay: 0,
          linkPreview: false,
        },
        {
          headers: {
            apikey: Environments.WHATSAPP_EVOLUTION_APIKEY,
            'Content-Type': 'application/json',
          },
          timeout: 30000,
        }
      )

      return response.status >= 200 && response.status < 300
    } catch (error: any) {
      console.log('WhatsAppClient.send error:', error?.message || error)
      return false
    }
  }
}