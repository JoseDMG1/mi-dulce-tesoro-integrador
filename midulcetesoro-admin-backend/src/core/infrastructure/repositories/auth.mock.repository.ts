import { AuthRepository } from '../../domain/repositories/auth.repository'
import { Messages } from '../../../utils/constants/messages'
import { v4 as uuidv4 } from 'uuid'

export class AuthMockRepository implements AuthRepository {
  async signIn({
    email,
    password
  }: {
    email: string
    password: string
  }): Promise<{
    token: string
    refreshToken: string
  }> {
    if (!email || !password) {
      throw new Error(Messages.UNAUTHORIZED)
    }

    const token = `mock-token-${uuidv4()}`
    const refreshToken = `mock-refresh-${uuidv4()}`

    return {
      token,
      refreshToken
    }
  }

  async verify({
    token
  }: {
    token: string
  }): Promise<boolean> {
    if (!token) {
      return false
    }
    return true
  }
}
