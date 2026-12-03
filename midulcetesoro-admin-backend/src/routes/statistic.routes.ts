import { Router, Request, Response } from 'express'
import { GetStatisticUseCase } from '../core/usecases/get-statistic.usecase'
import { StatisticTypeOrmRepository } from '../core/infrastructure/repositories/statistic.typeorm.repository'
import { sendSuccess, sendError } from '../utils/response'
import { MessageCodes } from '../utils/constants/message-codes'
import { Messages } from '../utils/constants/messages'
import { StatusCodes } from '../utils/constants/status-codes'

const router = Router()

const statisticRepository = new StatisticTypeOrmRepository()
const getStatisticUseCase = new GetStatisticUseCase(statisticRepository)

router.get('/', async (req: Request, res: Response) => {
  try {
    const { date, reportTimeRange, reportType, categoryName, productName } = req.query as {
      date?: string
      reportTimeRange?: string
      reportType?: string
      categoryName?: string
      productName?: string
    }

    if (!date || !reportTimeRange || !reportType) {
      return sendError(res, StatusCodes.BAD_REQUEST, MessageCodes.BAD_REQUEST, Messages.MUST_SPEFICY_FILTERS)
    }

    const statistic = await getStatisticUseCase.getStatistic({
      date,
      reportTimeRange,
      reportType,
      categoryName: categoryName ? String(categoryName) : undefined,
      productName: productName ? String(productName) : undefined,
    })

    return sendSuccess(res, {
      code: MessageCodes.OPERATION_SUCCESSFUL,
      message: Messages.OPERATION_SUCCESSFUL,
      data: statistic,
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
