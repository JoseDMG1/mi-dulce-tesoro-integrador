import { Router, Request, Response } from 'express'
import { ChatUseCase } from '../core/usecases/chat.usecase'
import { GetStatisticUseCase } from '../core/usecases/get-statistic.usecase'
import { ListSaleHistoryUseCase } from '../core/usecases/list-sale-history.usecase'
import { ExpenseStatisticUseCase } from '../core/usecases/expense-statistic.usecase'
import { StatisticTypeOrmRepository } from '../core/infrastructure/repositories/statistic.typeorm.repository'
import { SaleHistoryTypeOrmRepository } from '../core/infrastructure/repositories/sale-history.typeorm.repository'
import { ExpenseTypeOrmRepository } from '../core/infrastructure/repositories/expense.typeorm.repository'
import { sendSuccess, sendError } from '../utils/response'
import { MessageCodes } from '../utils/constants/message-codes'
import { Messages } from '../utils/constants/messages'
import { StatusCodes } from '../utils/constants/status-codes'

import { platformChat } from '../operations/platform-chat'
import type { DeepSeekMessage } from '../clients/deepseek.client'

const router = Router()

const statisticRepository = new StatisticTypeOrmRepository()
const saleHistoryRepository = new SaleHistoryTypeOrmRepository()
const expenseRepository = new ExpenseTypeOrmRepository()

const getStatisticUseCase = new GetStatisticUseCase(statisticRepository)
const listSaleHistoryUseCase = new ListSaleHistoryUseCase(saleHistoryRepository)
const expenseStatisticUseCase = new ExpenseStatisticUseCase(expenseRepository)

const chatUseCase = new ChatUseCase({
  getStatisticUseCase,
  listSaleHistoryUseCase,
  expenseStatisticUseCase,
})

router.post('/', async (req: Request, res: Response) => {
  try {
    const { message, date, history } = req.body as { message?: string; date?: string; history?: unknown }

    if (typeof message !== 'string' || !message.trim() || message.length > 1200) {
      return sendError(res, StatusCodes.BAD_REQUEST, MessageCodes.BAD_REQUEST, Messages.MUST_SPEFICY_BODY)
    }

    const messages: DeepSeekMessage[] = Array.isArray(history) ? history.slice(-6)
      .filter(item => item && ['user', 'assistant'].includes(item.role) && typeof item.content === 'string')
      .map(item => ({ role: item.role, content: item.content.slice(0, 1800) })) : []
    const result = date || (process.env.WHATSAPP_ENABLED === 'true' && /whatsapp|wasap/i.test(message))
      ? await chatUseCase.chat(message, date)
      : await platformChat(message, messages)

    return sendSuccess(res, {
      code: MessageCodes.OPERATION_SUCCESSFUL,
      message: Messages.OPERATION_SUCCESSFUL,
      data: result,
    })
  } catch (err) {
    const error = err as Error

    if (error.message === Messages.UNAUTHORIZED) {
      return sendError(res, StatusCodes.UNAUTHORIZED_ERROR, MessageCodes.UNAUTHORIZED, Messages.UNAUTHORIZED)
    }

    if (error.message === Messages.SERVICE_UNAVAILABLE) {
      return sendError(res, StatusCodes.SERVICE_NOT_AVAILABLE, MessageCodes.SERVICE_NOT_AVAILABLE, Messages.SERVICE_UNAVAILABLE)
    }

    return sendError(res, StatusCodes.UNCONTROLLER_ERROR, MessageCodes.UNCONTROLLER_ERROR, Messages.UNCONTROLLER_ERROR)
  }
})

export default router
