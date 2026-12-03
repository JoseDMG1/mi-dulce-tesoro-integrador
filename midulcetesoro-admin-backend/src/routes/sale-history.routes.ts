import { Router, Request, Response } from 'express'
import { ListSaleHistoryUseCase } from '../core/usecases/list-sale-history.usecase'
import { SaleHistoryTypeOrmRepository } from '../core/infrastructure/repositories/sale-history.typeorm.repository'
import { sendSuccess, sendError } from '../utils/response'
import { MessageCodes } from '../utils/constants/message-codes'
import { Messages } from '../utils/constants/messages'
import { StatusCodes } from '../utils/constants/status-codes'

const router = Router()

const saleHistoryRepository = new SaleHistoryTypeOrmRepository()
const listSaleHistoryUseCase = new ListSaleHistoryUseCase(saleHistoryRepository)

router.get('/', async (req: Request, res: Response) => {
  try {
    const { date, limit, page } = req.query as { date?: string; limit?: string; page?: string }

    if (!date) {
      return sendError(res, StatusCodes.BAD_REQUEST, MessageCodes.BAD_REQUEST, Messages.MUST_SPEFICY_DATE)
    }

    const histories = await listSaleHistoryUseCase.invoke({
      date,
      limit: limit ? Number(limit) : undefined,
      page: page ? Number(page) : undefined,
    })

    return sendSuccess(res, {
      code: MessageCodes.OPERATION_SUCCESSFUL,
      message: Messages.OPERATION_SUCCESSFUL,
      data: histories,
    })
  } catch (err) {
    const error = err as Error

    if (error.message === Messages.MUST_SPEFICY_PAGE) {
      return sendError(res, StatusCodes.BAD_REQUEST, MessageCodes.BAD_REQUEST, Messages.MUST_SPEFICY_PAGE)
    }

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
