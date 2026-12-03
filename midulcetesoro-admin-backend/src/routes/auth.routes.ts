import { Router, Request, Response } from 'express'
import { SignInUseCase } from '../core/usecases/signin.usecase'
import { ValidateUserUseCase } from '../core/usecases/validate-user.usecase'
import { AuthMockRepository } from '../core/infrastructure/repositories/auth.mock.repository'
import { AuthLogiflyRepository } from '../core/infrastructure/repositories/auth.logifly.repository'
import { sendSuccess, sendError } from '../utils/response'
import { MessageCodes } from '../utils/constants/message-codes'
import { Messages } from '../utils/constants/messages'
import { StatusCodes } from '../utils/constants/status-codes'
import { Environments } from '../environments'
import axios from 'axios'
import https from 'https'
import { logiflyOwnerLogin } from '../utils/utils'

import { LocalAuth, localAuthEnabled } from '../operations/local-auth'

const router = Router()
const agent = new https.Agent({ family: 6 })

const authRepository = localAuthEnabled ? new LocalAuth() : Environments.MOCK_AUTH
  ? new AuthMockRepository()
  : new AuthLogiflyRepository()

const signInUseCase = new SignInUseCase(authRepository)
const validateUserUseCase = new ValidateUserUseCase(authRepository)

router.post('/signin', async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return sendError(res, StatusCodes.BAD_REQUEST, MessageCodes.BAD_REQUEST, Messages.MUST_SPEFICY_CREDENTIALS)
    }

    const userCredentials = await signInUseCase.invoke({ email, password })

    return sendSuccess(res, {
      code: MessageCodes.OPERATION_SUCCESSFUL,
      message: Messages.OPERATION_SUCCESSFUL,
      data: userCredentials,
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

router.get('/validate', async (req: Request, res: Response) => {
  try {
    const authHeader = req.headers.authorization

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return sendError(res, StatusCodes.UNAUTHORIZED_ERROR, MessageCodes.UNAUTHORIZED, Messages.UNAUTHORIZED)
    }

    const token = authHeader.split(' ')[1]
    const isValid = await validateUserUseCase.invoke({ token })

    return sendSuccess(res, {
      code: MessageCodes.OPERATION_SUCCESSFUL,
      message: Messages.OPERATION_SUCCESSFUL,
      data: { isValid },
    })
  } catch (err) {
    const error = err as Error

    if (error.message === Messages.UNAUTHORIZED) {
      return sendError(res, StatusCodes.UNAUTHORIZED_ERROR, MessageCodes.UNAUTHORIZED, Messages.UNAUTHORIZED)
    }

    return sendError(res, StatusCodes.UNCONTROLLER_ERROR, MessageCodes.UNCONTROLLER_ERROR, Messages.UNCONTROLLER_ERROR)
  }
})

router.post('/request-password-change', async (req: Request, res: Response) => {
  try {
    const { email } = req.body

    if (!email) {
      return sendError(res, StatusCodes.BAD_REQUEST, MessageCodes.BAD_REQUEST, 'Must specify email')
    }

    if (localAuthEnabled) {
      return res.status(400).json({ message: 'Solicita el cambio de contraseña al administrador.' })
    }

    if (Environments.MOCK_AUTH) {
      return sendSuccess(res, {
        code: MessageCodes.OPERATION_SUCCESSFUL,
        message: Messages.OPERATION_SUCCESSFUL,
      })
    }

    const { token: ownerToken } = await logiflyOwnerLogin()

    await axios.post(
      `${Environments.LOGIFLY_BASE_URL}/api/v1/request-password-change`,
      {
        email,
        app: 'Mi-Dulce-Tesoro',
        language: 'es',
      },
      {
        headers: {
          Authorization: `Bearer ${ownerToken}`,
        },
        httpsAgent: agent,
      }
    )

    return sendSuccess(res, {
      code: MessageCodes.OPERATION_SUCCESSFUL,
      message: Messages.OPERATION_SUCCESSFUL,
    })
  } catch (err) {
    const error = err as Error

    if (error.message === Messages.UNAUTHORIZED) {
      return sendError(res, StatusCodes.UNAUTHORIZED_ERROR, MessageCodes.UNAUTHORIZED, Messages.UNAUTHORIZED)
    }

    return sendError(res, StatusCodes.UNCONTROLLER_ERROR, MessageCodes.UNCONTROLLER_ERROR, Messages.UNCONTROLLER_ERROR)
  }
})

export default router
