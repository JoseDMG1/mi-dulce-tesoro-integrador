import { AuthRepository } from "../domain/repositories/auth.repository";

export class SignInUseCase {
  constructor(private readonly authRepository: AuthRepository) {}

  async invoke ({
    email,
    password
  }: {
    email: string
    password: string
  }) {
    const userCredentials = await this.authRepository.signIn({
      email,
      password
    })

    return userCredentials
  }
}