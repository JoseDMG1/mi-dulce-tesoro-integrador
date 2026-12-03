import { Router, Request, Response } from 'express'
import { ListCategoryUseCase } from '../core/usecases/list-categories.usecase'
import { CategoryTypeOrmRepository } from '../core/infrastructure/repositories/category.typeorm.repository'
import { sendSuccess, sendError } from '../utils/response'
import { MessageCodes } from '../utils/constants/message-codes'
import { Messages } from '../utils/constants/messages'
import { StatusCodes } from '../utils/constants/status-codes'

const router = Router()

const categoryRepository = new CategoryTypeOrmRepository()
const listCategoryUseCase = new ListCategoryUseCase(categoryRepository)

router.get('/', async (_req: Request, res: Response) => {
  try {
    const categories = await listCategoryUseCase.invoke()

    return sendSuccess(res, {
      code: MessageCodes.OPERATION_SUCCESSFUL,
      message: Messages.OPERATION_SUCCESSFUL,
      data: categories,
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
