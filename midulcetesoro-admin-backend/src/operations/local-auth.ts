import { createHash, createHmac, timingSafeEqual } from 'node:crypto'
import { Environments } from '../environments'
import { Messages } from '../utils/constants/messages'
import type { AuthRepository } from '../core/domain/repositories/auth.repository'

const email = process.env.PANEL_EMAIL
const password = process.env.PANEL_PASSWORD
export const localAuthEnabled = Boolean(email && password && process.env.JWT_SECRET)

function equal(a: string, b: string) {
  return timingSafeEqual(createHash('sha256').update(a).digest(), createHash('sha256').update(b).digest())
}

function signature(value: string) {
  return createHmac('sha256', Environments.JWT_SECRET).update(value).digest('base64url')
}

export class LocalAuth implements AuthRepository {
  async signIn({ email: username, password: supplied }: { email: string; password: string }) {
    if (!localAuthEnabled || typeof username !== 'string' || typeof supplied !== 'string' ||
        !equal(username.trim().toLowerCase(), email!.toLowerCase()) || !equal(supplied, password!)) {
      throw new Error(Messages.UNAUTHORIZED)
    }
    const expires = String(Date.now() + 8 * 3_600_000)
    return { token: `${expires}.${signature(expires)}`, refreshToken: '' }
  }

  async verify({ token }: { token: string }) {
    const [expires, mac, extra] = token.split('.')
    return localAuthEnabled && !!mac && extra === undefined && /^\d{13}$/.test(expires) &&
      Number(expires) > Date.now() && equal(mac, signature(expires))
  }
}
