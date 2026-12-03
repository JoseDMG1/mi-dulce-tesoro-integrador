import axios from 'axios'
import { WhatsAppClient } from './whatsapp.client'
import { Environments } from '../environments'

jest.mock('axios')

const mockedAxios = axios as jest.Mocked<typeof axios>

describe('WhatsAppClient', () => {
  const original = {
    enabled: Environments.WHATSAPP_ENABLED,
    url: Environments.WHATSAPP_EVOLUTION_URL,
    apikey: Environments.WHATSAPP_EVOLUTION_APIKEY,
    instance: Environments.WHATSAPP_EVOLUTION_INSTANCE,
  }

  beforeEach(() => {
    jest.clearAllMocks()
    Environments.WHATSAPP_ENABLED = true
    Environments.WHATSAPP_EVOLUTION_URL = 'http://localhost:8084/'
    Environments.WHATSAPP_EVOLUTION_APIKEY = 'secret'
    Environments.WHATSAPP_EVOLUTION_INSTANCE = 'dulce-ia'
  })

  afterAll(() => {
    Environments.WHATSAPP_ENABLED = original.enabled
    Environments.WHATSAPP_EVOLUTION_URL = original.url
    Environments.WHATSAPP_EVOLUTION_APIKEY = original.apikey
    Environments.WHATSAPP_EVOLUTION_INSTANCE = original.instance
  })

  it('envía el texto por la URL de Evolution normalizando el número', async () => {
    mockedAxios.post.mockResolvedValue({ status: 200, data: {} })
    const client = new WhatsAppClient()

    const ok = await client.send('+51 900 000 000', 'Hola, esto es una prueba')

    expect(ok).toBe(true)
    expect(mockedAxios.post).toHaveBeenCalledWith(
      'http://localhost:8084/message/sendText/dulce-ia',
      { number: '51900000000', text: 'Hola, esto es una prueba', delay: 0, linkPreview: false },
      expect.objectContaining({
        headers: { apikey: 'secret', 'Content-Type': 'application/json' },
      })
    )
  })

  it('completa con código de país si el número llega sin él', async () => {
    mockedAxios.post.mockResolvedValue({ status: 200, data: {} })

    const ok = await new WhatsAppClient().send('900000000', 'texto')

    expect(ok).toBe(true)
    const body = mockedAxios.post.mock.calls[0][1] as { number: string }
    expect(body.number).toBe('51900000000')
  })

  it('no envía si está deshabilitado', async () => {
    Environments.WHATSAPP_ENABLED = false

    const ok = await new WhatsAppClient().send('51900000000', 'texto')

    expect(ok).toBe(false)
    expect(mockedAxios.post).not.toHaveBeenCalled()
  })

  it('devuelve false si la API responde con error', async () => {
    mockedAxios.post.mockRejectedValue(new Error('ECONNREFUSED'))

    const ok = await new WhatsAppClient().send('51900000000', 'texto')

    expect(ok).toBe(false)
  })

  it('devuelve false si no hay URL configurada', async () => {
    Environments.WHATSAPP_EVOLUTION_URL = ''

    const ok = await new WhatsAppClient().send('51900000000', 'texto')

    expect(ok).toBe(false)
  })
})