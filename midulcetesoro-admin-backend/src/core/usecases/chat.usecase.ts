import { Environments } from '../../environments'
import { DeepSeekClient } from '../../clients/deepseek.client'
import { WhatsAppClient, WhatsAppSender } from '../../clients/whatsapp.client'
import {
  INTENT_CLASSIFICATION_SYSTEM_PROMPT,
  INTENT_CLASSIFICATION_FEW_SHOT_PROMPT,
} from '../../utils/constants/prompts/intent-classification.prompt'
import { RESPONSE_GENERATION_SYSTEM_PROMPT } from '../../utils/constants/prompts/response-generation.prompt'
import { getPeruLocalDate } from '../../utils/utils'
import { GetStatisticUseCase } from './get-statistic.usecase'
import { ListSaleHistoryUseCase } from './list-sale-history.usecase'
import { ExpenseStatisticUseCase } from './expense-statistic.usecase'

export type ChatCapability =
  | 'VENTAS_DEL_DIA'
  | 'VENTAS_DEL_MONTH'
  | 'HISTORIAL_VENTAS'
  | 'GASTOS_DEL_DIA'
  | 'GASTOS_DEL_MONTH'
  | 'IR_A'
  | 'EQUIPO'
  | 'NO_SOPORTADO'

export type ChatNavigationTarget = 'dashboard' | 'daily' | 'monthly' | 'expenses' | string | null

const UNSUPPORTED_SYSTEM_PROMPT =
  'Eres Dulce IA, el asistente virtual amable de una pastelería peruana. ' +
  'Responde al mensaje del usuario con un saludo cordial en español peruano (máximo 2 oraciones), ' +
  'sin inventar datos ni cifras, y ofrécele ayuda con los reportes reales del panel: ' +
  'ventas del día, ventas del mes, historial de ventas o gastos.'

const TEAM_ANSWER =
  '¡Claro! Este asistente de IA fue desarrollado por nuestro equipo de estudiantes de UPC:\n\n' +
  '1. Alvaro Ivan Roldan Candiotti (U22212565)\n' +
  '2. David Enrique Mondragon Laboriano (U21315863)\n' +
  '3. José Daniel Medina García (U22232430)\n' +
  '4. Kevin Kioharu Kobashikawa Cavero (U22204885)\n' +
  '5. Pablo Adrian Boza Torres (U22239512)\n\n' +
  '¿Necesitas ayuda con tus cifras del panel? Puedo consultar tus ventas, historial o gastos en tiempo real.'

export interface ChatResult {
  answer: string
  capability: ChatCapability
  goto: ChatNavigationTarget
  whatsappSent?: boolean
}

export interface ClassifiedIntent {
  capability: ChatCapability
  goto: ChatNavigationTarget
  whatsapp?: boolean
}

export interface ChatDependencies {
  getStatisticUseCase: Pick<GetStatisticUseCase, 'getStatistic'>
  listSaleHistoryUseCase: Pick<ListSaleHistoryUseCase, 'invoke'>
  expenseStatisticUseCase: Pick<ExpenseStatisticUseCase, 'execute'>
  currentDate?: () => string
  whatsappSender?: WhatsAppSender
}

/**
 * Dulce IA: asistente de IA generativa (DeepSeek)
 * integrado al panel administrativo con datos REALES.
 *
 * Pipeline de Prompt Engineering académico:
 *  1. Identificación de intención (Few-Shot Prompting vía DeepSeek).
 *  2. Ejecución de la capacidad con los use cases REALES de la aplicación
 *     (NUNCA se inventan cifras: el JSON de datos viene de la BD).
 *  3. Redacción de la respuesta (Few-Shot/Zero-Shot con los datos reales),
 *     con fallback local si DeepSeek no está configurado o falla (servicio
 *     apagado, modelo no disponible, timeout) para garantizar disponibilidad.
 */
export class ChatUseCase {
  constructor (private readonly dependencies: ChatDependencies) {}

  public async chat (message: string, date?: string): Promise<ChatResult> {
    if (!message || message.trim() === '') {
      throw new Error('Invalid data')
    }

    const targetDate = date || this.today()
    const intent = await this.classify(message)
    const capability = intent.capability

    let answer: string
    let goto: ChatNavigationTarget

    if (capability === 'NO_SOPORTADO') {
      answer = await this.unsupportedAnswer(message)
      goto = null
    } else if (capability === 'IR_A') {
      answer = this.navigationAnswer(intent.goto)
      goto = intent.goto
    } else if (capability === 'EQUIPO') {
      answer = TEAM_ANSWER
      goto = null
    } else {
      const data = await this.executeCapability(capability, targetDate)
      answer = await this.generateAnswer(message, capability, data, targetDate)
      goto = intent.goto
    }

    const whatsappSent = await this.forwardToWhatsApp(answer)
    if (whatsappSent) {
      answer = `${answer}\n\nEnviado por WhatsApp al destinatario configurado.`
    }

    return { answer, capability, goto, whatsappSent }
  }

  private async forwardToWhatsApp (answer: string): Promise<boolean> {
    if (!Environments.WHATSAPP_ENABLED || !Environments.WHATSAPP_TARGET_NUMBER) {
      return false
    }
    const sender = this.dependencies.whatsappSender || this.defaultWhatsAppSender
    return sender.send(Environments.WHATSAPP_TARGET_NUMBER, answer)
  }

  private readonly defaultWhatsAppSender: WhatsAppSender = new WhatsAppClient()

  private async classify (message: string): Promise<ClassifiedIntent> {
    if (Environments.DEEPSEEK_ENABLED) {
      try {
        const raw = await DeepSeekClient.chat({
          system: INTENT_CLASSIFICATION_SYSTEM_PROMPT,
          messages: [{
            role: 'user',
            content: `${INTENT_CLASSIFICATION_FEW_SHOT_PROMPT}\n\nConsulta del usuario:\n"${message}"`,
          }],
          maxTokens: 200,
          temperature: 0,
          jsonMode: true,
        })
        const parsed = this.parseIntentResponse(raw)
        if (parsed) {
          return this.correctIntent(message, {
            ...parsed,
            whatsapp: parsed.whatsapp || this.mentionsWhatsApp(message),
          })
        }
      } catch {
        // fallback local
      }
    }

    return {
      ...this.classifyIntentLocally(message),
      whatsapp: this.mentionsWhatsApp(message),
    }
  }

  private mentionsWhatsApp (message: string): boolean {
    const normalized = message.toLowerCase().trim()
    const sendRequest = /env[ií]a|enviar|mand(a|ame)|m[aá]ndame|pas[aá]|reenv[ií]a/.test(normalized)
    const channel = /whatsapp|wasap|whatssap|wa\b/.test(normalized)
    const mentionNumber = /al\s*(\+?51\s*)?9\d{8}/.test(normalized)
    return (channel && sendRequest) || mentionNumber || /por\s+(whatsapp|wasap|whatssap)/.test(normalized)
  }

  private mentionsTeam (message: string): boolean {
    const normalized = message.toLowerCase().replace(/\u00bf/g, '')
    return (
      /qui[eé]n(?:es)?\s+(han\s+)?(hecho|creado|desarrollado|implementado|construido|realizado|sido\s+los\s+que)/.test(normalized) ||
      /a\s+qui[eé]n\s+le\s+(debo|debemos)|qui[eé]n(?:es)?\s*(cre[oó]|hizo|desarroll[oó]|hace|construy[oó])/.test(normalized) ||
      /creadores|creador\b|desarrolladores|desarrollador\b|integrantes|autores|creador(es)?\s+del\s+asistente/.test(normalized) ||
      /equipo\s+de\s+(desarrollo|ia|desarrolladores|estudiantes|trabajo)/.test(normalized) ||
      /qui[eé]n\s+es(ta)?n?\s+(detr[aá]s|encargados)|qui[eé]nes\s+participaron/.test(normalized) ||
      /who\s+(made|created|built|developed)|created\s+by/.test(normalized)
    )
  }

  private correctIntent (message: string, intent: ClassifiedIntent): ClassifiedIntent {
    const normalized = message.toLowerCase().trim()
    const mentionsMonth = /mes|mensual|mensualmente|abril|mayo|junio|julio|agosto|septiembre|setiembre|octubre|noviembre|diciembre|enero|febrero|marzo/.test(normalized)
    const mentionsSales = /venta|ventas|vendi|vendí|vendieron|vendio|vendío|producto|productos/.test(normalized)

    if (intent.capability === 'HISTORIAL_VENTAS' && mentionsMonth && mentionsSales) {
      return { capability: 'VENTAS_DEL_MONTH', goto: 'monthly', whatsapp: intent.whatsapp }
    }

    return intent
  }

  private parseIntentResponse (raw: string): ClassifiedIntent | null {
    const start = raw.indexOf('{')
    const end = raw.lastIndexOf('}')
    if (start === -1 || end <= start) {
      return null
    }
    try {
      const parsed = JSON.parse(raw.slice(start, end + 1)) as {
        capability?: string
        goto?: string | null
        whatsapp?: boolean
      }
      const capability = parsed.capability as ChatCapability
      if (!this.isValidCapability(capability)) {
        return null
      }
      return { capability, goto: parsed.goto || null, whatsapp: parsed.whatsapp === true }
    } catch {
      return null
    }
  }

  private isValidCapability (capability: string): capability is ChatCapability {
    return [
      'VENTAS_DEL_DIA',
      'VENTAS_DEL_MONTH',
      'HISTORIAL_VENTAS',
      'GASTOS_DEL_DIA',
      'GASTOS_DEL_MONTH',
      'IR_A',
      'EQUIPO',
      'NO_SOPORTADO',
    ].includes(capability)
  }

  private classifyIntentLocally (message: string): ClassifiedIntent {
    const normalized = message.toLowerCase().trim()
    const mentionsGasto = /gasto|gast(e|é|a|ó|o)|gastos/.test(normalized)
    const mentionsMonth = /mes|mensual|mensualmente|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre|enero|febrero|marzo/.test(normalized)
    const mentionsToday = /hoy|diario|diaria|del dia|del día/.test(normalized)
    const mentionsHistory = /historial|historial de ventas|ultimas|últimas|recientes|lista de ventas/.test(normalized)
    const mentionsSales = /venta|ventas|vendí|vendi|vendio|vendío|ingreso|ingresos|caja/.test(normalized)

    if (this.mentionsTeam(normalized)) {
      return { capability: 'EQUIPO', goto: null }
    }

    if (mentionsHistory) {
      return { capability: 'HISTORIAL_VENTAS', goto: null }
    }

    if (mentionsGasto) {
      return {
        capability: mentionsMonth ? 'GASTOS_DEL_MONTH' : 'GASTOS_DEL_DIA',
        goto: mentionsMonth ? 'monthly' : 'expenses',
      }
    }

    if (mentionsSales) {
      const month = mentionsMonth && !mentionsToday
      return { capability: month ? 'VENTAS_DEL_MONTH' : 'VENTAS_DEL_DIA', goto: month ? 'monthly' : 'daily' }
    }

    const goto = this.resolveGoto(normalized)
    if (goto) {
      return { capability: 'IR_A', goto }
    }

    return { capability: 'NO_SOPORTADO', goto: null }
  }

  private resolveGoto (message: string): ChatNavigationTarget {
    const normalized = message.toLowerCase()
    if (/gasto/.test(normalized)) {
      return 'expenses'
    }
    if (/mensual|reporte|month/.test(normalized)) {
      return 'monthly'
    }
    if (/diario|diaria|hoy|day/.test(normalized)) {
      return 'daily'
    }
    if (/dashboard|panel|inicio|principal/.test(normalized)) {
      return 'dashboard'
    }
    return null
  }

  private async executeCapability (capability: ChatCapability, date: string): Promise<any> {
    switch (capability) {
      case 'VENTAS_DEL_DIA':
        return this.dependencies.getStatisticUseCase.getStatistic({ date, reportTimeRange: 'day', reportType: 'money' })
      case 'VENTAS_DEL_MONTH':
        return this.dependencies.getStatisticUseCase.getStatistic({ date, reportTimeRange: 'month', reportType: 'money' })
      case 'HISTORIAL_VENTAS':
        return this.dependencies.listSaleHistoryUseCase.invoke({ date, limit: 5, page: 1 })
      case 'GASTOS_DEL_DIA':
        return this.dependencies.expenseStatisticUseCase.execute({ date, reportTimeRange: 'day' })
      case 'GASTOS_DEL_MONTH':
        return this.dependencies.expenseStatisticUseCase.execute({ date, reportTimeRange: 'month' })
      default:
        return null
    }
  }

  private async generateAnswer (
    message: string,
    capability: ChatCapability,
    data: any,
    date: string
  ): Promise<string> {
    if (Environments.DEEPSEEK_ENABLED) {
      try {
        const summary = this.buildSummary(capability, data)
        const generated = await DeepSeekClient.chat({
          system: RESPONSE_GENERATION_SYSTEM_PROMPT,
          messages: [{
            role: 'user',
            content:
              `Consulta del usuario: "${message}"\nCapacidad: ${capability}\nFecha: ${date}\n\n` +
              `DATOS REALES (obtenidos del sistema; NO debes inventar ni cambiar estas cifras):\n` +
              `${JSON.stringify(data)}\n\n` +
              (summary ? `RESUMEN OFICIAL calculado por el sistema (úsalo tal cual):\n${summary}\n\n` : '') +
              `Genera una respuesta breve, amable y en español peruano. Si DATOS REALES contiene información, NUNCA digas que no hay ventas, gastos ni registros: responde con esos datos.`,
          }],
          maxTokens: 300,
          temperature: 0.3,
        })

        const trimmed = generated.trim()
        if (trimmed.length > 0 && !(this.isDenialAnswer(trimmed) && this.hasRealData(data))) {
          return trimmed
        }
      } catch {
        // fallback local
      }
    }

    return this.localAnswer(capability, data, date)
  }

  private buildSummary (capability: ChatCapability, data: any): string {
    const month = capability === 'VENTAS_DEL_MONTH' || capability === 'GASTOS_DEL_MONTH'
    const day = capability === 'VENTAS_DEL_DIA' || capability === 'GASTOS_DEL_DIA'
    if (month || day) {
      const total = capability === 'VENTAS_DEL_MONTH'
        ? this.totalFromMonth(data)
        : this.toNumber(day && capability === 'GASTOS_DEL_DIA' ? (data?.totalAmount ?? data) : (data?.totalAmount ?? data))
      const products = Array.isArray(data?.products) ? data.products : []
      const lines = products.map((product: any) =>
        `- ${product?.productName}: ${this.toNumber(product?.totalQuantitySale)} un., ${this.formatAmount(this.toNumber(product?.totalAmountSale))}`
      )
      const base = `Total: ${this.formatAmount(total)}`
      return lines.length > 0 ? `${base}\nDetalle:\n${lines.join('\n')}` : base
    }
    if (capability === 'HISTORIAL_VENTAS') {
      const sales = Array.isArray(data?.data) ? data.data : Array.isArray(data) ? data : []
      if (sales.length === 0) {
        return 'Total: 0 registros'
      }
      const lines = sales.slice(0, 5).map((sale: any) =>
        `- ${sale?.productName || 'Producto'}: ${this.toNumber(sale?.productQuantity || sale?.quantity)} un.`
      )
      return `Total: ${sales.length} registro(s)\nDetalle:\n${lines.join('\n')}`
    }
    return ''
  }

  private hasRealData (data: any): boolean {
    if (Array.isArray(data?.products) && data.products.length > 0) return true
    if (Array.isArray(data?.paymentMethods) && data.paymentMethods.length > 0) return true
    if (Array.isArray(data?.data) && data.data.length > 0) return true
    if (Array.isArray(data) && data.length > 0) return true
    return this.toNumber(data?.totalAmount ?? data) > 0
  }

  private isDenialAnswer (text: string): boolean {
    const normalized = text.toLowerCase()
    return /no\s+(hay|tengo|tiene|existe|encontr|c|registr)/.test(normalized) ||
      /sin\s+(ventas|registros|datos|inform|venta)/.test(normalized) ||
      /no tengo/.test(normalized) ||
      /(historia|registr|report)\w*\s+vacio/.test(normalized) ||
      /est[aá]\s+vac[ií]o/.test(normalized)
  }

  private localAnswer (capability: ChatCapability, data: any, date: string): string {
    switch (capability) {
      case 'VENTAS_DEL_DIA': {
        const total = this.toNumber(data?.totalAmount)
        const sales = this.toNumber(data?.totalSales)
        return `¡Claro! Las ventas de hoy (` + this.formatAmount(total) + `) se registraron en ${sales} venta(s). ¿Deseas el detalle por producto?`
      }
      case 'VENTAS_DEL_MONTH': {
        const products = Array.isArray(data?.products) ? data.products : []
        if (products.length > 0) {
          const lines = products.map((product: any) => {
            const amount = this.toNumber(product?.totalAmountSale)
            const quantity = this.toNumber(product?.totalQuantitySale)
            const unit = quantity > 0 ? this.formatAmount(amount / quantity) : this.formatAmount(0)
            return `• ${product?.productName}: ${quantity} un. × ${unit} = ${this.formatAmount(amount)}`
          })
          const total = this.totalFromMonth(data)
          return `Estos son los productos vendidos este mes:\n${lines.join('\n')}\nTotal del mes: ` + this.formatAmount(total) + `.\n¿Deseas que te muestre el reporte mensual completo?`
        }
        const total = this.totalFromMonth(data)
        return `¡Claro! Las ventas de este mes suman ` + this.formatAmount(total) + `. ¿Deseas que te muestre el reporte mensual completo?`
      }
      case 'HISTORIAL_VENTAS': {
        const sales = Array.isArray(data?.data) ? data.data : Array.isArray(data) ? data : []
        if (sales.length === 0) {
          return `No encontré ventas registradas para el ${date}. ¿Deseas consultar otro día?`
        }
        const summary = sales
          .slice(0, 5)
          .map((sale: any, index: number) => {
            const quantity = this.toNumber(sale?.productQuantity || sale?.quantity)
            const price = this.toNumber(sale?.productPrice || sale?.price || sale?.totalAmountSale)
            const priceLabel = price > 0 ? ` (${this.formatAmount(price)})` : ''
            return `${index + 1}. ${sale?.productName || 'Producto'} — ${quantity} un.${priceLabel}`
          })
          .join('\n')
        return `Estas fueron tus últimas ventas:\n${summary}\n¿Deseas ver el detalle completo de alguna?`
      }
      case 'GASTOS_DEL_DIA': {
        const total = this.toNumber(data?.totalAmount ?? data)
        return `¡Claro! Los gastos de hoy suman ` + this.formatAmount(total) + `. ¿Deseas ver el detalle por categoría?`
      }
      case 'GASTOS_DEL_MONTH': {
        const total = this.toNumber(data?.totalAmount ?? data)
        return `¡Claro! Los gastos de este mes suman ` + this.formatAmount(total) + `. ¿Deseas ver el reporte mensual?`
      }
      default:
        return this.noSupportedAnswer()
    }
  }

  private totalFromMonth (data: any): number {
    if (data && typeof data.totalAmount === 'number') {
      return data.totalAmount
    }
    const methods = Array.isArray(data?.paymentMethods) ? data.paymentMethods : []
    if (methods.length > 0) {
      return methods.reduce((sum: number, method: any) => sum + this.toNumber(method?.totalAmountSale), 0)
    }
    const products = Array.isArray(data?.products) ? data.products : []
    if (products.length > 0) {
      return products.reduce((sum: number, product: any) => sum + this.toNumber(product?.totalAmountSale), 0)
    }
    return this.toNumber(data?.totalAmount)
  }

  private navigationAnswer (goto: ChatNavigationTarget): string {
    const labels: Record<string, string> = {
      dashboard: 'el panel de resumen donde verás las cifras del día',
      daily: 'el reporte diario de ventas',
      monthly: 'el reporte mensual consolidado',
      expenses: 'la sección de gastos',
    }
    return `¡Perfecto! Te llevo a ` + (labels[goto as string] || 'la sección solicitada') + `. ¿Necesitas algo más?`
  }

  private async unsupportedAnswer (message: string): Promise<string> {
    if (Environments.DEEPSEEK_ENABLED) {
      try {
        const generated = await DeepSeekClient.chat({
          system: UNSUPPORTED_SYSTEM_PROMPT,
          messages: [{ role: 'user', content: message }],
          maxTokens: 200,
          temperature: 0.5,
        })
        const trimmed = generated.trim()
        if (trimmed.length > 0) {
          return trimmed
        }
      } catch {
        // fallback a la plantilla local
      }
    }
    return this.noSupportedAnswer()
  }

  private noSupportedAnswer (): string {
    return (
      'Hola, soy Dulce IA 🤖. Puedo ayudarte con tus cifras en tiempo real: prueba preguntando ' +
      '"¿cuánto vendí hoy?", "ventas de este mes", "historial de ventas" o "gastos de hoy".'
    )
  }

  private today (): string {
    if (this.dependencies.currentDate) {
      return this.dependencies.currentDate()
    }
    return getPeruLocalDate()
  }

  private toNumber (value: any): number {
    const number = Number(value)
    return Number.isNaN(number) ? 0 : number
  }

  private formatAmount (amount: number): string {
    return amount.toLocaleString('es-PE', { style: 'currency', currency: 'PEN' })
  }
}
