import { ExpenseRepository } from "../domain/repositories/expense.repository";

export class SaveExpenseUseCase {
  constructor (
    private readonly expenseRepository: ExpenseRepository
  ) {}
  
  public async saveExpense ({
    user,
    amount,
    location,
    source,
    description
  }: {
    user: string
    amount: number
    location: string
    source: string
    description: string
  }) {
    if (
      !user ||
      !amount ||
      !location ||
      !source ||
      !description
    ) {
      throw new Error('Invalid data')
    }

    await this.expenseRepository.saveExpense({
      user,
      amount,
      location,
      source,
      description
    })
  }
}