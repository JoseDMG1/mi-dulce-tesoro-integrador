
import { Messages } from "./constants/messages";
import { Environments } from '../environments'
import { Loggerfy } from "loggerfy";
import axios from "axios";
import https from 'https'

const logger = new Loggerfy()

const agent = new https.Agent({
  family: 6
})

export function convertPeruToUtc(date: Date): Date {
  const peruTimezoneOffsetInHours = -5;
  const peruOffsetInMilliseconds = peruTimezoneOffsetInHours * 60 * 60 * 1000
  const utcDate = new Date(date.getTime() - peruOffsetInMilliseconds)
  return utcDate
}

export function getPeruLocalDate(date: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Lima' }).format(date)
}

export function getUtcRangeFromLocalDateString(localDateStr: string, offsetHours = -5) {
  const [year, month, day] = localDateStr.split('-').map(Number);

  // Creamos fechas locales (UTC-5)
  const startLocal = new Date(Date.UTC(year, month - 1, day, 0, 0, 0));
  const endLocal = new Date(Date.UTC(year, month - 1, day, 23, 59, 59, 999));

  const offsetMs = offsetHours * 60 * 60 * 1000;

  const startUTC = new Date(startLocal.getTime() - offsetMs);
  const endUTC = new Date(endLocal.getTime() - offsetMs);

  return { startUTC, endUTC };
}

export const logiflyOwnerLogin = async (): Promise<{
  token: string
  refreshToken: string
}> => {
  if (Environments.MOCK_AUTH) {
    return {
      token: 'mock-owner-token',
      refreshToken: 'mock-owner-refresh-token',
    }
  }

  try {
    const response = await axios.post(`${Environments.LOGIFLY_BASE_URL}/api/v1/owners/signin`, {
      email: Environments.LOGIFLY_EMAIL,
      password: Environments.LOGIFLY_PASSWORD
    }, {
      httpsAgent: agent
    })

    const statusCode = response.status

    if (statusCode !== 200) {
      throw new Error(Messages.UNAUTHORIZED)
    }

    return {
      token: response.data.data.token,
      refreshToken: response.data.data.refreshToken,
    }
  } catch (err) {
    const error = err as Error
    console.log(error)
    logger
      .error()
      .setCode('logiflyOwnerLogin')
      .setDetail('Response object')
      .setMessage('Response object')
      .setMetadata({
        message: error.message
      })
      .write()

    throw new Error(Messages.UNAUTHORIZED)
  }
}

export const logiflyLogin = async ({
  ownerToken,
  email,
  password,
  origin
}: {
  ownerToken: string
  email: string
  password: string
  origin: string
}): Promise<{
  token: string
  refreshToken: string
}> => {
  if (Environments.MOCK_AUTH) {
    return {
      token: `mock-token-${email}`,
      refreshToken: `mock-refresh-${email}`,
    }
  }

  try {
    const response = await axios.post(`${Environments.LOGIFLY_BASE_URL}/api/v1/signin`, {
        email,
        password
      }, {
      headers: {
        Authorization: `Bearer ${ownerToken}`,
        origin
      },
      httpsAgent: agent
    })

    const statusCode = response.status

    if (statusCode !== 200) {
      throw new Error(Messages.UNAUTHORIZED)
    }

    return {
      token: response.data.data.token,
      refreshToken: response.data.data.refreshToken,
    }
  } catch (err) {
    const error = err as Error
    console.log(error)
    logger
      .error()
      .setCode('logiflyLogin')
      .setDetail('Response object')
      .setMessage('Response object')
      .setMetadata({
        message: error.message
      })
      .write()

    throw new Error(Messages.UNAUTHORIZED)
  }
}

export const logiflyVerifyUser = async ({
  token
}: {
  token: string
}): Promise<boolean> => {
  if (Environments.MOCK_AUTH) {
    return true
  }

  try {
    const response = await axios.post(`${Environments.LOGIFLY_BASE_URL}/api/v1/verify`, {
      roles: [
        'user'
      ],
      app: 'Mi Dulce Tesoro'
    }, {
      headers: {
        Authorization: `Bearer ${token}`
      },
      httpsAgent: agent
    })

    logger
      .info()
      .setCode('logiflyVerifyUser')
      .setDetail('Response object')
      .setMessage('Response object')
      .setMetadata({
        response: response.data
      })
      .write()

    return response.data.data.isValid as boolean
  } catch (err) {
    const error = err as Error
    console.log(error)
    logger
      .error()
      .setCode('logiflyVerifyUser')
      .setDetail('Response object')
      .setMessage('Response object')
      .setMetadata({
        message: error.message
      })
      .write()

    throw new Error(Messages.UNAUTHORIZED)
  }
}