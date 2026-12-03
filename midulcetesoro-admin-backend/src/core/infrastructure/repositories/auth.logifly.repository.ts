import { AuthRepository } from "../../domain/repositories/auth.repository";
import { Messages } from "../../../utils/constants/messages";
import { logiflyLogin, logiflyOwnerLogin, logiflyVerifyUser } from "../../../utils/utils";
import { Loggerfy } from "loggerfy";
import { Environments } from "../../../environments";

const logger = new Loggerfy()

export class AuthLogiflyRepository implements AuthRepository {
  async verify({ token }: { token: string }): Promise<boolean> {
    try {
      const isValid = await logiflyVerifyUser({
        token
      })

      return isValid
    } catch (err) {
      const error = err as Error
      console.log(error)
      logger
        .error()
        .setCode('AuthLogiflyRepository.signIn')
        .setDetail('Error processing request')
        .setMessage('Error processing request')
        .setMetadata({
          message: error.message
        })
        .write()

      if (error.message === Messages.UNAUTHORIZED) {
        throw new Error(Messages.UNAUTHORIZED)
      }

      throw new Error(Messages.UNCONTROLLER_ERROR)
    }
  }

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
    try {
      const ownerCredentials = await logiflyOwnerLogin()

      const userCredentials = await logiflyLogin({
        ownerToken: ownerCredentials.token,
        email,
        password,
        origin: Environments.ORIGIN
      })

      return userCredentials
    } catch (err) {
      const error = err as Error
      console.log(error)
      logger
        .error()
        .setCode('AuthLogiflyRepository.signIn')
        .setDetail('Error processing request')
        .setMessage('Error processing request')
        .setMetadata({
          message: error.message
        })
        .write()

      if (error.message === Messages.UNAUTHORIZED) {
        throw new Error(Messages.UNAUTHORIZED)
      }

      throw new Error(Messages.UNCONTROLLER_ERROR)
    }
  }
}