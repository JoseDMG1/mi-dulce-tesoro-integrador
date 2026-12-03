import { useEffect, useRef, useState } from 'react'
import { ChatService } from '../services/chat.service'

interface ChatMessage {
  id: string
  role: 'user' | 'bot'
  text: string
  whatsappSent?: boolean
  source?: string
}

interface ChatWidgetProps {
  onNavigate: (goto: string) => void
}

const SUGGESTIONS = [
  '¿Cuánto vendí hoy?',
  'Compara las ventas de enero y febrero',
  '¿Cómo está el almacén ahora?',
  '¿Cómo apruebo un cierre mensual?',
]

const GOTO_TO_TAB: Record<string, string> = {
  dashboard: 'dashboard',
  daily: 'daily',
  monthly: 'monthly',
  expenses: 'expenses',
}

export function ChatWidget ({ onNavigate }: ChatWidgetProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const listRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight
    }
  }, [messages, isLoading])

  const push = (role: 'user' | 'bot', text: string, whatsappSent?: boolean, source?: string) => {
    setMessages((current) => [
      ...current,
      { id: `msg-${current.length}-${Date.now()}`, role, text, whatsappSent, source },
    ])
  }

  const handleSend = async (message: string) => {
    const trimmed = message.trim()
    if (!trimmed || isLoading) {
      return
    }

    push('user', trimmed)
    setInput('')
    setIsLoading(true)

    try {
      const result = await ChatService.sendChat(trimmed, messages.slice(-6).map(item => ({
        role: item.role === 'bot' ? 'assistant' : 'user',
        content: item.text,
      })))

      push('bot', result.answer, result.whatsappSent, result.source)

      if (result.goto) {
        const tab = GOTO_TO_TAB[result.goto] || result.goto
        onNavigate(tab)
      }
    } catch {
      push(
        'bot',
        'Disculpa, no pude conectarme con Dulce IA en este momento. Asegurate de haber iniciado sesion e intenta de nuevo.'
      )
    } finally {
      setIsLoading(false)
    }
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      void handleSend(input)
    }
  }

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">
      {isOpen && (
        <div className="flex h-[30rem] w-[min(26rem,calc(100vw-3rem))] max-h-[78vh] flex-col overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-brand-brown/10">
          <div className="flex items-center justify-between bg-brand-brown px-4 py-3">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20 text-base">
                {'\u{1F916}'}
              </span>
              <div>
                <p className="text-sm font-semibold text-white">Dulce IA</p>
                <p className="text-[10px] text-brand-cream">Asistente del panel</p>
              </div>
            </div>
            <button
              type="button"
              aria-label="Cerrar chat"
              onClick={() => setIsOpen(false)}
              className="text-white/80 transition hover:text-white"
            >
              {'\u00D7'}
            </button>
          </div>

          <div ref={listRef} className="flex-1 overflow-y-auto bg-stone-50 px-3 py-4">
            {messages.length === 0 && (
              <div className="mb-3">
                <p className="mb-1 text-sm font-medium text-slate-800">
                  Hola, soy Dulce IA. Estas son algunas consultas que puedo responder:
                </p>
              </div>
            )}

            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`mb-2 max-w-[85%] rounded-2xl px-3 py-2 text-sm ${
                  msg.role === 'user'
                    ? 'ml-auto bg-brand-brown text-white'
                    : 'bg-white text-slate-800'
                }`}
              >
                <p className="whitespace-pre-wrap">{msg.role === 'bot'
                  ? msg.text.split(/\*\*([^*]+)\*\*/g).map((part, index) => index % 2 ? <strong key={index}>{part}</strong> : part)
                  : msg.text}</p>
                {msg.source && <p className="mt-1 text-[10px] text-text-light">{msg.source}</p>}
                {msg.whatsappSent && (
                  <p className="mt-1 text-[10px] text-brand-brown/70">
                    Enviado también por WhatsApp
                  </p>
                )}
              </div>
            ))}

            {isLoading && (
              <div className="flex items-center gap-1.5 rounded-2xl bg-white px-3 py-2 text-sm text-slate-400">
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-brand-brown" />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-brand-brown [animation-delay:150ms]" />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-brand-brown [animation-delay:300ms]" />
              </div>
            )}
          </div>

          <div className="border-t border-slate-200 bg-white px-3 py-2">
            {messages.length === 0 && (
              <div className="mb-2 flex flex-wrap gap-1.5">
                {SUGGESTIONS.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    disabled={isLoading}
                    onClick={() => void handleSend(suggestion)}
                    className="rounded-full border border-brand-brown/40 bg-cream px-2.5 py-1 text-[11px] text-brand-brown transition hover:bg-brand-brown hover:text-white"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            )}

            <div className="flex items-center gap-2">
              <input
                value={input}
                maxLength={1200}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Escribe tu consulta..."
                className="w-full rounded-full border border-slate-300 px-3 py-1.5 text-sm outline-none transition focus:border-brand-brown"
                disabled={isLoading}
              />
              <button
                type="button"
                aria-label="Enviar"
                disabled={isLoading || !input.trim()}
                onClick={() => void handleSend(input)}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-brown text-white transition hover:opacity-90 disabled:opacity-40"
              >
                {'\u2191'}
              </button>
            </div>
          </div>
        </div>
      )}

      <button
        type="button"
        aria-label="Abrir Dulce IA"
        onClick={() => setIsOpen((open) => !open)}
        className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-brown text-2xl text-white shadow-lg transition hover:scale-105 hover:shadow-xl"
      >
        {isOpen ? '\u00D7' : '\u{1F916}'}
      </button>
    </div>
  )
}

export default ChatWidget
