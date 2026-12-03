import { Router, Request, Response } from 'express'
import { ExpenseStatisticUseCase } from '../core/usecases/expense-statistic.usecase'
import { ListExpenseUseCase } from '../core/usecases/list-expense.usecase'
import { SaveExpenseUseCase } from '../core/usecases/save-expense.usecase'
import { ExpenseTypeOrmRepository } from '../core/infrastructure/repositories/expense.typeorm.repository'
import { sendSuccess, sendError } from '../utils/response'
import { MessageCodes } from '../utils/constants/message-codes'
import { Messages } from '../utils/constants/messages'
import { StatusCodes } from '../utils/constants/status-codes'

const router = Router()

const expenseRepository = new ExpenseTypeOrmRepository()
const expenseStatisticUseCase = new ExpenseStatisticUseCase(expenseRepository)
const listExpenseUseCase = new ListExpenseUseCase(expenseRepository)
const saveExpenseUseCase = new SaveExpenseUseCase(expenseRepository)

router.get('/statistics', async (req: Request, res: Response) => {
  try {
    const { date, reportTimeRange } = req.query as { date?: string; reportTimeRange?: string }

    if (!date || !reportTimeRange) {
      return sendError(res, StatusCodes.BAD_REQUEST, MessageCodes.BAD_REQUEST, Messages.MUST_SPEFICY_FILTERS)
    }

    const totalExpenses = await expenseStatisticUseCase.execute({
      date,
      reportTimeRange: reportTimeRange as 'day' | 'month',
    })

    return sendSuccess(res, {
      code: MessageCodes.OPERATION_SUCCESSFUL,
      message: `Total expenses in ${reportTimeRange}: ${date}`,
      data: totalExpenses,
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

router.get('/', async (req: Request, res: Response) => {
  try {
    const { date } = req.query as { date?: string }

    if (!date) {
      return sendError(res, StatusCodes.BAD_REQUEST, MessageCodes.BAD_REQUEST, Messages.MUST_SPEFICY_FILTERS)
    }

    const expenses = await listExpenseUseCase.listExpense({ date })

    return sendSuccess(res, {
      code: MessageCodes.OPERATION_SUCCESSFUL,
      message: Messages.OPERATION_SUCCESSFUL,
      data: expenses,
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

router.post('/', async (req: Request, res: Response) => {
  try {
    const { user, amount, location, source, description } = req.body

    if (!user || !amount || !location || !source || !description) {
      return sendError(
        res,
        StatusCodes.BAD_REQUEST,
        MessageCodes.BAD_REQUEST,
        `${Messages.MUST_SPEFICY_BODY}: user, amount, location, source and description.`
      )
    }

    await saveExpenseUseCase.saveExpense({
      user,
      amount,
      description,
      location,
      source,
    })

    return sendSuccess(res, {
      code: MessageCodes.OPERATION_SUCCESSFUL,
      message: Messages.EXPENSE_SAVED,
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
