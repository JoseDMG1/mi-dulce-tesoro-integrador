import { Router, Request, Response } from 'express'
import { ListProductUseCase } from '../core/usecases/list-products.usecase'
import { ProductTypeOrmRepository } from '../core/infrastructure/repositories/product.typeorm.repository'
import { sendSuccess, sendError } from '../utils/response'
import { MessageCodes } from '../utils/constants/message-codes'
import { Messages } from '../utils/constants/messages'
import { StatusCodes } from '../utils/constants/status-codes'

const router = Router()

const productRepository = new ProductTypeOrmRepository()
const listProductUseCase = new ListProductUseCase(productRepository)

router.get('/', async (req: Request, res: Response) => {
  try {
    const { categoryId } = req.query as { categoryId?: string }

    const products = await listProductUseCase.invoke({
      categoryId: categoryId || undefined,
    })

    return sendSuccess(res, {
      code: MessageCodes.OPERATION_SUCCESSFUL,
      message: Messages.OPERATION_SUCCESSFUL,
      data: products,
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
