import axios from 'axios'
import { Environments } from '../environments'

export interface DeepSeekMessage {
  role: 'system' | 'user' | 'assistant'
  content: string
}

export interface DeepSeekChatOptions {
  system?: string
  messages: DeepSeekMessage[]
  maxTokens?: number
  temperature?: number
  jsonMode?: boolean
  timeoutMs?: number
}

/** Cliente del endpoint compatible con Chat Completions de DeepSeek. */
export class DeepSeekClient {
  public static async chat(options: DeepSeekChatOptions): Promise<string> {
    if (!Environments.DEEPSEEK_API_KEY) {
      throw new Error('DEEPSEEK_API_KEY is not configured')
    }
    const messages: DeepSeekMessage[] = options.system
      ? [{ role: 'system', content: options.system }, ...options.messages]
      : options.messages
    const response = await axios.post(
      `${Environments.DEEPSEEK_BASE_URL}/chat/completions`,
      {
        model: Environments.DEEPSEEK_MODEL,
        messages,
        max_tokens: options.maxTokens ?? 1024,
        temperature: options.temperature ?? 0.3,
        thinking: { type: 'disabled' },
        response_format: options.jsonMode ? { type: 'json_object' } : undefined,
        stream: false,
      },
      { timeout: options.timeoutMs ?? 20000, headers: { Authorization: `Bearer ${Environments.DEEPSEEK_API_KEY}` } },
    )
    const content = response.data?.choices?.[0]?.message?.content
    if (typeof content !== 'string' || !content.trim()) throw new Error('DeepSeek returned an empty response')
    return content.trim()
  }
}
