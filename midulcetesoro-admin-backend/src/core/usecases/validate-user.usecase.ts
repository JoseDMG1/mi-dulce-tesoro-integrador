import { AuthRepository } from "../domain/repositories/auth.repository";

export class ValidateUserUseCase {
  constructor(private readonly authRepository: AuthRepository) {}

  async invoke ({
    token
  }: {
    token: string
  }) {
    const isValid = await this.authRepository.verify({
      token
    })

    return isValid
  }
}