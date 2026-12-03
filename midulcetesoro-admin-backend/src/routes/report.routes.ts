import { Router, Request, Response } from 'express'
import { GetReportsUseCase } from '../core/usecases/get-reports.usecase'
import { StatisticTypeOrmRepository } from '../core/infrastructure/repositories/statistic.typeorm.repository'
import { ReportLibraryRepository } from '../core/infrastructure/repositories/report.library.repository'
import { sendError, sendExcelFile } from '../utils/response'
import { MessageCodes } from '../utils/constants/message-codes'
import { Messages } from '../utils/constants/messages'
import { StatusCodes } from '../utils/constants/status-codes'

const router = Router()

const statisticRepository = new StatisticTypeOrmRepository()
const reportRepository = new ReportLibraryRepository()
const getReportsUseCase = new GetReportsUseCase(statisticRepository, reportRepository)

router.get('/', async (req: Request, res: Response) => {
  try {
    const { date, categoryName } = req.query as { date?: string; categoryName?: string }

    if (!date || !categoryName) {
      return sendError(res, StatusCodes.BAD_REQUEST, MessageCodes.BAD_REQUEST, Messages.MUST_SPEFICY_FILTERS)
    }

    const bufferFile = await getReportsUseCase.getStatistic({
      date,
      categoryName,
    })

    return sendExcelFile(res, bufferFile, `${date}:${categoryName}`)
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
