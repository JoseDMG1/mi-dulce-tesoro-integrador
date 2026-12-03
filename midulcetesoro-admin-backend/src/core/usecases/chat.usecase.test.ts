import { ChatUseCase } from './chat.usecase'
import { DeepSeekClient } from '../../clients/deepseek.client'
import { Environments } from '../../environments'

jest.mock('../../clients/deepseek.client', () => ({
  DeepSeekClient: {
    chat: jest.fn(),
  },
}))

interface FakeDeps {
  getStatisticUseCase: {
    getStatistic: jest.Mock
  }
  listSaleHistoryUseCase: {
    invoke: jest.Mock
  }
  expenseStatisticUseCase: {
    execute: jest.Mock
  }
  currentDate?: jest.Mock
  whatsappSender?: { send: jest.Mock }
}

function buildDeps (): FakeDeps {
  return {
    getStatisticUseCase: {
      getStatistic: jest.fn(),
    },
    listSaleHistoryUseCase: {
      invoke: jest.fn(),
    },
    expenseStatisticUseCase: {
      execute: jest.fn(),
    },
    currentDate: jest.fn(() => '2025-08-02'),
  }
}

const mockedDeepSeek = DeepSeekClient.chat as jest.MockedFunction<typeof DeepSeekClient.chat>

beforeEach(() => { Environments.WHATSAPP_TARGET_NUMBER = '51900000000' })

describe('ChatUseCase', () => {
  const originalDeepSeekEnabled = Environments.DEEPSEEK_ENABLED
  const originalWhatsappEnabled = Environments.WHATSAPP_ENABLED

  beforeEach(() => {
    jest.clearAllMocks()
    Environments.WHATSAPP_ENABLED = false
  })

  afterAll(() => {
    Environments.DEEPSEEK_ENABLED = originalDeepSeekEnabled
    Environments.WHATSAPP_ENABLED = originalWhatsappEnabled
  })

  describe('chat con clasificacion local (DeepSeek deshabilitado)', () => {
    beforeEach(() => {
      Environments.DEEPSEEK_ENABLED = false
    })

    it('responde ventas de hoy cuando solo se usa la fecha actual', async () => {
      const deps = buildDeps()
      deps.getStatisticUseCase.getStatistic.mockResolvedValue({
        totalSales: 12,
        totalAmount: 1560.5,
      })
      const useCase = new ChatUseCase(deps)

      const result = await useCase.chat('cuanto vendi hoy')

      expect(result.capability).toBe('VENTAS_DEL_DIA')
      expect(result.answer).toContain('1,560')
      expect(deps.getStatisticUseCase.getStatistic).toHaveBeenCalledWith({
        date: '2025-08-02',
        reportTimeRange: 'day',
        reportType: 'money',
      })
    })

    it('usa la fecha pasada explicitamente cuando se indica', async () => {
      const deps = buildDeps()
      deps.getStatisticUseCase.getStatistic.mockResolvedValue({
        totalSales: 5,
        totalAmount: 800,
      })
      const useCase = new ChatUseCase(deps)

      const result = await useCase.chat('cuanto vendi ayer', '2025-08-01')

      expect(result.goto).toBe('daily')
      expect(deps.getStatisticUseCase.getStatistic).toHaveBeenCalledWith({
        date: '2025-08-01',
        reportTimeRange: 'day',
        reportType: 'money',
      })
    })

    it('responde las ventas del mes a partir del mes real', async () => {
      const deps = buildDeps()
      deps.getStatisticUseCase.getStatistic.mockResolvedValue({
        products: [
          { productName: 'Torta', totalAmountSale: 2000, totalQuantitySale: 10 },
          { productName: 'Alfajor', totalAmountSale: 1500, totalQuantitySale: 30 },
        ],
        paymentMethods: [],
      })
      const useCase = new ChatUseCase(deps)

      const result = await useCase.chat('cuantas ventas tuvo este mes')

      expect(result.capability).toBe('VENTAS_DEL_MONTH')
      expect(result.answer).toContain('3,500')
    })

    it('responde historial de ventas con datos reales', async () => {
      const deps = buildDeps()
      deps.listSaleHistoryUseCase.invoke.mockResolvedValue({
        data: [
          { productName: 'Torta', totalQuantitySale: 4, totalAmountSale: 340 },
          { productName: 'Cupcake', totalQuantitySale: 8, totalAmountSale: 80 },
        ],
      })
      const useCase = new ChatUseCase(deps)

      const result = await useCase.chat('muestrame el historial de ventas')

      expect(result.capability).toBe('HISTORIAL_VENTAS')
      expect(result.answer).toContain('Torta')
      expect(deps.listSaleHistoryUseCase.invoke).toHaveBeenCalledWith({
        date: '2025-08-02',
        limit: 5,
        page: 1,
      })
    })

    it('responde gastos de hoy', async () => {
      const deps = buildDeps()
      deps.expenseStatisticUseCase.execute.mockResolvedValue(240.75)
      const useCase = new ChatUseCase(deps)

      const result = await useCase.chat('cuanto gaste hoy')

      expect(result.capability).toBe('GASTOS_DEL_DIA')
      expect(result.answer).toContain('240')
      expect(deps.expenseStatisticUseCase.execute).toHaveBeenCalledWith({
        date: '2025-08-02',
        reportTimeRange: 'day',
      })
    })

    it('responde gastos del mes', async () => {
      const deps = buildDeps()
      deps.expenseStatisticUseCase.execute.mockResolvedValue(4300)
      const useCase = new ChatUseCase(deps)

      const result = await useCase.chat('gastos del mes')

      expect(result.capability).toBe('GASTOS_DEL_MONTH')
      expect(result.answer).toContain('4,300')
    })

    it('navega a la seccion indicada', async () => {
      const deps = buildDeps()
      const useCase = new ChatUseCase(deps)

      const result = await useCase.chat('llévame al dashboard')

      expect(result.capability).toBe('IR_A')
      expect(result.goto).toBe('dashboard')
    })

    it('navega al reporte mensual', async () => {
      const result = await new ChatUseCase(buildDeps()).chat('quiero ver el reporte mensual')
      expect(result.capability).toBe('IR_A')
      expect(result.goto).toBe('monthly')
    })

    it('navega al reporte diario', async () => {
      const result = await new ChatUseCase(buildDeps()).chat('ir a la vista diaria')
      expect(result.capability).toBe('IR_A')
      expect(result.goto).toBe('daily')
    })

    it('responde NO_SOPORTADO sin consultar datos', async () => {
      const deps = buildDeps()
      const useCase = new ChatUseCase(deps)

      const result = await useCase.chat('¿cómo preparo un tres leches?')

      expect(result.capability).toBe('NO_SOPORTADO')
      expect(deps.getStatisticUseCase.getStatistic).not.toHaveBeenCalled()
    })

    it('responde con el equipo cuando preguntan quiénes hicieron el asistente', async () => {
      const deps = buildDeps()
      const useCase = new ChatUseCase(deps)

      const result = await useCase.chat('¿quiénes han hecho este asistente de IA?')

      expect(result.capability).toBe('EQUIPO')
      expect(result.answer).toContain('Alvaro Ivan Roldan Candiotti (U22212565)')
      expect(result.answer).toContain('David Enrique Mondragon Laboriano (U21315863)')
      expect(result.answer).toContain('José Daniel Medina García (U22232430)')
      expect(result.answer).toContain('Kevin Kioharu Kobashikawa Cavero (U22204885)')
      expect(result.answer).toContain('Pablo Adrian Boza Torres (U22239512)')
      expect(deps.getStatisticUseCase.getStatistic).not.toHaveBeenCalled()
    })

    it('reconoce otras formas de preguntar por el equipo', async () => {
      const deps = buildDeps()
      const useCase = new ChatUseCase(deps)

      const form1 = await useCase.chat('¿quién creó este asistente?')
      const form2 = await useCase.chat('¿quien desarrollo el sistema?')
      const form3 = await useCase.chat('¿cuáles son los desarrolladores del proyecto?')

      expect(form1.capability).toBe('EQUIPO')
      expect(form2.capability).toBe('EQUIPO')
      expect(form3.capability).toBe('EQUIPO')
      expect(form3.answer).toContain('Pablo Adrian Boza Torres (U22239512)')
    })

    it('lanza error para mensaje vacio', async () => {
      const useCase = new ChatUseCase(buildDeps())
      await expect(useCase.chat('   ')).rejects.toThrow('Invalid data')
    })

    it('envía por WhatsApp la respuesta (envío automático de cada respuesta, clasificacion local)', async () => {
      Environments.WHATSAPP_ENABLED = true
      const whatsappSender = { send: jest.fn().mockResolvedValue(true) }
      const deps = buildDeps()
      deps.whatsappSender = whatsappSender
      deps.getStatisticUseCase.getStatistic.mockResolvedValue({
        totalSales: 3,
        totalAmount: 120,
      })
      const useCase = new ChatUseCase(deps)

      const result = await useCase.chat('envía por whatsapp cuánto vendí hoy')

      expect(result.capability).toBe('VENTAS_DEL_DIA')
      expect(result.whatsappSent).toBe(true)
      expect(whatsappSender.send).toHaveBeenCalledWith('51900000000', expect.stringContaining('120'))
      expect(result.answer).toContain('Enviado por WhatsApp al destinatario configurado.')
    })

    it('envía por WhatsApp aunque el usuario no lo pida (siempre que esté habilitado)', async () => {
      Environments.WHATSAPP_ENABLED = true
      const whatsappSender = { send: jest.fn().mockResolvedValue(true) }
      const deps = buildDeps()
      deps.whatsappSender = whatsappSender
      deps.getStatisticUseCase.getStatistic.mockResolvedValue({
        totalSales: 1,
        totalAmount: 60,
      })
      const useCase = new ChatUseCase(deps)

      const result = await useCase.chat('cuanto vendi hoy')

      expect(result.whatsappSent).toBe(true)
      expect(whatsappSender.send).toHaveBeenCalledWith('51900000000', expect.stringContaining('60'))
      expect(result.answer).toContain('Enviado por WhatsApp al destinatario configurado.')
    })

    it('no envía por WhatsApp si WHATSAPP_ENABLED está deshabilitado', async () => {
      Environments.WHATSAPP_ENABLED = false
      const whatsappSender = { send: jest.fn().mockResolvedValue(true) }
      const deps = buildDeps()
      deps.whatsappSender = whatsappSender
      const useCase = new ChatUseCase(deps)

      const result = await useCase.chat('cuanto vendi hoy')

      expect(result.whatsappSent).toBe(false)
      expect(whatsappSender.send).not.toHaveBeenCalled()
      expect(result.answer).not.toContain('WhatsApp')
    })

    it('envía por WhatsApp incluso un mensaje no soportado', async () => {
      Environments.WHATSAPP_ENABLED = true
      const whatsappSender = { send: jest.fn().mockResolvedValue(true) }
      const deps = buildDeps()
      deps.whatsappSender = whatsappSender
      const useCase = new ChatUseCase(deps)

      const result = await useCase.chat('envíamelo por whatsapp')

      expect(result.capability).toBe('NO_SOPORTADO')
      expect(result.whatsappSent).toBe(true)
      expect(whatsappSender.send).toHaveBeenCalledWith('51900000000', expect.stringContaining('Dulce IA'))
      expect(result.answer).toContain('Enviado por WhatsApp al destinatario configurado.')
    })
  })

  describe('chat con DeepSeek habilitado', () => {
    beforeEach(() => {
      Environments.DEEPSEEK_ENABLED = true
    })

    it('clasifica con DeepSeek y devuelve capability parseado', async () => {
      mockedDeepSeek
        .mockResolvedValueOnce('{"capability":"GASTOS_DEL_DIA","goto":null}')
        .mockResolvedValueOnce('Los gastos de hoy suman S/ 88.00')
      const deps = buildDeps()
      deps.expenseStatisticUseCase.execute.mockResolvedValue(88)
      const useCase = new ChatUseCase(deps)

      const result = await useCase.chat('cuanto gaste hoy')

      expect(result.capability).toBe('GASTOS_DEL_DIA')
      expect(result.answer).toContain('88')
      expect(mockedDeepSeek).toHaveBeenCalledTimes(2)
    })

    it('hace fallback local cuando DeepSeek devuelve respuesta no parseable', async () => {
      mockedDeepSeek.mockResolvedValueOnce('texto sin json')
      const deps = buildDeps()
      deps.getStatisticUseCase.getStatistic.mockResolvedValue({
        totalSales: 3,
        totalAmount: 120,
      })
      const useCase = new ChatUseCase(deps)

      const result = await useCase.chat('ventas de hoy')

      expect(result.capability).toBe('VENTAS_DEL_DIA')
      expect(result.answer).toContain('120')
    })

    it('hace fallback local cuando DeepSeek devuelve una capacidad no valida', async () => {
      mockedDeepSeek
        .mockResolvedValueOnce('{"capability":"NO_EXISTE","goto":null}')
        .mockResolvedValueOnce('La respuesta generada')
      const deps = buildDeps()
      deps.getStatisticUseCase.getStatistic.mockResolvedValue({
        totalSales: 3,
        totalAmount: 120,
      })
      const useCase = new ChatUseCase(deps)

      const result = await useCase.chat('ventas de hoy')

      expect(result.capability).toBe('VENTAS_DEL_DIA')
      expect(result.answer).toBe('La respuesta generada')
    })

    it('hace fallback local cuando DeepSeek responde JSON invalido con llaves', async () => {
      mockedDeepSeek
        .mockResolvedValueOnce('{"capability":"VENTAS_DEL_MONTH" "goto":null}')
        .mockResolvedValueOnce('Ok')
      const deps = buildDeps()
      deps.getStatisticUseCase.getStatistic.mockResolvedValue({
        products: [{ productName: 'Torta', totalQuantitySale: 1, totalAmountSale: 139 }],
        paymentMethods: [],
      })
      const useCase = new ChatUseCase(deps)

      const result = await useCase.chat('ventas del mes')

      expect(result.capability).toBe('VENTAS_DEL_MONTH')
      expect(result.answer).toBe('Ok')
    })

    it('hace fallback local cuando DeepSeek lanza error', async () => {
      mockedDeepSeek.mockRejectedValueOnce(new Error('ECONNREFUSED'))
      const deps = buildDeps()
      deps.getStatisticUseCase.getStatistic.mockResolvedValue({
        totalSales: 2,
        totalAmount: 60,
      })
      const useCase = new ChatUseCase(deps)

      const result = await useCase.chat('cuanto vendi hoy')

      expect(result.capability).toBe('VENTAS_DEL_DIA')
      expect(result.answer).toContain('60')
    })

    it('genera la respuesta con DeepSeek y la devuelve', async () => {
      mockedDeepSeek
        .mockResolvedValueOnce('{"capability":"HISTORIAL_VENTAS","goto":null}')
        .mockResolvedValueOnce('Esa es una muy buena pregunta!')
      const deps = buildDeps()
      deps.listSaleHistoryUseCase.invoke.mockResolvedValue({ data: [] })
      const useCase = new ChatUseCase(deps)

      const result = await useCase.chat('historial de ventas')

      expect(result.answer).toBe('Esa es una muy buena pregunta!')
    })

    it('responde NO_SOPORTADO con saludo generado por DeepSeek', async () => {
      mockedDeepSeek
        .mockResolvedValueOnce('{"capability":"NO_SOPORTADO","goto":null}')
        .mockResolvedValueOnce('¡Hola! ¿En qué puedo ayudarte hoy?')
      const deps = buildDeps()
      const useCase = new ChatUseCase(deps)

      const result = await useCase.chat('hola buenas tardes')

      expect(result.capability).toBe('NO_SOPORTADO')
      expect(result.answer).toBe('¡Hola! ¿En qué puedo ayudarte hoy?')
      expect(mockedDeepSeek).toHaveBeenCalledTimes(2)
      expect(deps.getStatisticUseCase.getStatistic).not.toHaveBeenCalled()
    })

    it('responde el equipo cuando DeepSeek clasifica EQUIPO', async () => {
      mockedDeepSeek
        .mockResolvedValueOnce('{"capability":"EQUIPO","goto":null}')
      const deps = buildDeps()
      const useCase = new ChatUseCase(deps)

      const result = await useCase.chat('¿quiénes han hecho este asistente de IA?')

      expect(result.capability).toBe('EQUIPO')
      expect(result.answer).toContain('Alvaro Ivan Roldan Candiotti (U22212565)')
      expect(result.answer).toContain('Kevin Kioharu Kobashikawa Cavero (U22204885)')
      expect(mockedDeepSeek).toHaveBeenCalledTimes(1)
      expect(deps.getStatisticUseCase.getStatistic).not.toHaveBeenCalled()
    })

    it('hace fallback a la plantilla cuando DeepSeek no puede generar el saludo', async () => {
      mockedDeepSeek
        .mockResolvedValueOnce('{"capability":"NO_SOPORTADO","goto":null}')
        .mockRejectedValueOnce(new Error('ECONNREFUSED'))
      const useCase = new ChatUseCase(buildDeps())

      const result = await useCase.chat('hola buenas tardes')

      expect(result.capability).toBe('NO_SOPORTADO')
      expect(result.answer).toContain('Hola, soy Dulce IA')
    })

    it('corrige HISTORIAL_VENTAS a VENTAS_DEL_MONTH cuando menciona un mes y productos', async () => {
      mockedDeepSeek
        .mockResolvedValueOnce('{"capability":"HISTORIAL_VENTAS","goto":null}')
        .mockResolvedValueOnce('Productos de agosto: Torta x2 y Macarons x8.')
      const deps = buildDeps()
      deps.getStatisticUseCase.getStatistic.mockResolvedValue({
        products: [
          { productName: 'Torta', totalQuantitySale: 2, totalAmountSale: 278 },
          { productName: 'Macarons', totalQuantitySale: 8, totalAmountSale: 176 },
        ],
        paymentMethods: [],
      })
      const useCase = new ChatUseCase(deps)

      const result = await useCase.chat('quisiera saber cuáles fueron todos los productos que se vendieron este mes, con su precio y cantidad')

      expect(result.capability).toBe('VENTAS_DEL_MONTH')
      expect(deps.getStatisticUseCase.getStatistic).toHaveBeenCalledWith({
        date: '2025-08-02',
        reportTimeRange: 'month',
        reportType: 'money',
      })
      expect(result.answer).toBe('Productos de agosto: Torta x2 y Macarons x8.')
    })

    it('no corrige al historial cuando la consulta no menciona un mes', async () => {
      mockedDeepSeek
        .mockResolvedValueOnce('{"capability":"HISTORIAL_VENTAS","goto":null}')
        .mockResolvedValueOnce('Estas fueron tus últimas ventas: Torta x1.')
      const deps = buildDeps()
      deps.listSaleHistoryUseCase.invoke.mockResolvedValue({
        data: [{ productName: 'Torta', productQuantity: 1 }],
      })
      const useCase = new ChatUseCase(deps)

      const result = await useCase.chat('muéstrame el historial de ventas')

      expect(result.capability).toBe('HISTORIAL_VENTAS')
      expect(result.answer).toBe('Estas fueron tus últimas ventas: Torta x1.')
    })

    it('cae a la respuesta local si el modelo niega haber datos cuando sí los hay', async () => {
      mockedDeepSeek
        .mockResolvedValueOnce('{"capability":"VENTAS_DEL_MONTH","goto":null}')
        .mockResolvedValueOnce('Lo siento, pero no tengo ventas registradas para este mes.')
      const deps = buildDeps()
      deps.getStatisticUseCase.getStatistic.mockResolvedValue({
        products: [{ productName: 'Torta', totalQuantitySale: 2, totalAmountSale: 278 }],
        paymentMethods: [],
      })
      const useCase = new ChatUseCase(deps)

      const result = await useCase.chat('productos vendidos este mes')

      expect(result.answer).toContain('• Torta')
      expect(result.answer).toContain('Total del mes')
    })

    it('cae a la respuesta local si el modelo niega con "sin ventas"', async () => {
      mockedDeepSeek
        .mockResolvedValueOnce('{"capability":"VENTAS_DEL_MONTH","goto":null}')
        .mockResolvedValueOnce('Sin ventas registradas todavía para este mes.')
      const deps = buildDeps()
      deps.getStatisticUseCase.getStatistic.mockResolvedValue({
        products: [{ productName: 'Macarons', totalQuantitySale: 8, totalAmountSale: 176 }],
        paymentMethods: [],
      })
      const useCase = new ChatUseCase(deps)

      const result = await useCase.chat('ventas de este mes')

      expect(result.answer).toContain('• Macarons')
      expect(result.answer).toContain('Total del mes')
    })

    it('conserva la respuesta del modelo cuando niega datos y realmente no hay datos', async () => {
      mockedDeepSeek
        .mockResolvedValueOnce('{"capability":"VENTAS_DEL_MONTH","goto":null}')
        .mockResolvedValueOnce('Todavía no hay ventas registradas para este mes.')
      const deps = buildDeps()
      deps.getStatisticUseCase.getStatistic.mockResolvedValue({ products: [], paymentMethods: [] })
      const useCase = new ChatUseCase(deps)

      const result = await useCase.chat('ventas de este mes')

      expect(result.answer).toBe('Todavía no hay ventas registradas para este mes.')
    })

    it('envía por WhatsApp cada respuesta con DeepSeek habilitado', async () => {
      Environments.WHATSAPP_ENABLED = true
      mockedDeepSeek
        .mockResolvedValueOnce('{"capability":"VENTAS_DEL_DIA","goto":null,"whatsapp":true}')
        .mockResolvedValueOnce('Hoy vendiste S/ 120.00 en 3 ventas.')
      const whatsappSender = { send: jest.fn().mockResolvedValue(true) }
      const deps = buildDeps()
      deps.whatsappSender = whatsappSender
      deps.getStatisticUseCase.getStatistic.mockResolvedValue({
        totalSales: 3,
        totalAmount: 120,
      })
      const useCase = new ChatUseCase(deps)

      const result = await useCase.chat('envía por whatsapp cuánto vendí hoy')

      expect(result.whatsappSent).toBe(true)
      expect(whatsappSender.send).toHaveBeenCalledWith('51900000000', 'Hoy vendiste S/ 120.00 en 3 ventas.')
      expect(result.answer).toContain('Enviado por WhatsApp al destinatario configurado.')
    })

    it('envía por WhatsApp aunque el modelo marque whatsapp=false (envío automático)', async () => {
      Environments.WHATSAPP_ENABLED = true
      mockedDeepSeek
        .mockResolvedValueOnce('{"capability":"VENTAS_DEL_DIA","goto":null,"whatsapp":false}')
        .mockResolvedValueOnce('Hoy vendiste S/ 120.00 en 3 ventas.')
      const whatsappSender = { send: jest.fn().mockResolvedValue(true) }
      const deps = buildDeps()
      deps.whatsappSender = whatsappSender
      deps.getStatisticUseCase.getStatistic.mockResolvedValue({
        totalSales: 3,
        totalAmount: 120,
      })
      const useCase = new ChatUseCase(deps)

      const result = await useCase.chat('cuanto vendi hoy')

      expect(result.whatsappSent).toBe(true)
      expect(whatsappSender.send).toHaveBeenCalledWith('51900000000', 'Hoy vendiste S/ 120.00 en 3 ventas.')
    })

    it('no envía por WhatsApp con DeepSeek habilitado si WHATSAPP_ENABLED está deshabilitado', async () => {
      Environments.WHATSAPP_ENABLED = false
      mockedDeepSeek
        .mockResolvedValueOnce('{"capability":"VENTAS_DEL_DIA","goto":null}')
        .mockResolvedValueOnce('Hoy vendiste S/ 120.00 en 3 ventas.')
      const whatsappSender = { send: jest.fn().mockResolvedValue(true) }
      const deps = buildDeps()
      deps.whatsappSender = whatsappSender
      deps.getStatisticUseCase.getStatistic.mockResolvedValue({
        totalSales: 3,
        totalAmount: 120,
      })
      const useCase = new ChatUseCase(deps)

      const result = await useCase.chat('cuanto vendi hoy')

      expect(result.whatsappSent).toBe(false)
      expect(whatsappSender.send).not.toHaveBeenCalled()
    })
  })
})