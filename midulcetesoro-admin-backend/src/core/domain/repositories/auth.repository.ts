export interface AuthRepository {
  signIn({
    email,
    password
  }: {
    email: string
    password: string
  }): Promise<{
    token: string
    refreshToken: string
  }>

  verify({
    token
  }: {
    token: string
  }): Promise<boolean>
}