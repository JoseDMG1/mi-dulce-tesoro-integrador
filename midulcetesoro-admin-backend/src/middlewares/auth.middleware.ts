import { Request, Response, NextFunction } from 'express'
import { MessageCodes } from '../utils/constants/message-codes'
import { Messages } from '../utils/constants/messages'
import { Environments } from '../environments'
import { logiflyVerifyUser } from '../utils/utils'

import { LocalAuth, localAuthEnabled } from '../operations/local-auth'

const localAuth = new LocalAuth()

export async function authMiddleware(req: Request, res: Response, next: NextFunction) {
  try {
    const authHeader = req.headers.authorization

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        code: MessageCodes.UNAUTHORIZED,
        message: Messages.UNAUTHORIZED,
      })
    }

    const token = authHeader.split(' ')[1]

    if (localAuthEnabled) {
      if (await localAuth.verify({ token })) return next()
      return res.status(401).json({ code: MessageCodes.UNAUTHORIZED, message: Messages.UNAUTHORIZED })
    }
    if (Environments.MOCK_AUTH) {
      if (!token) {
        return res.status(401).json({
          code: MessageCodes.UNAUTHORIZED,
          message: Messages.UNAUTHORIZED,
        })
      }
      return next()
    }

    const isValid = await logiflyVerifyUser({ token })

    if (!isValid) {
      return res.status(401).json({
        code: MessageCodes.UNAUTHORIZED,
        message: Messages.UNAUTHORIZED,
      })
    }

    next()
  } catch {
    return res.status(401).json({
      code: MessageCodes.UNAUTHORIZED,
      message: Messages.UNAUTHORIZED,
    })
  }
}
