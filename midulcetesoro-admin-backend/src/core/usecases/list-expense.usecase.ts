import { ExpenseRepository } from "../domain/repositories/expense.repository";

export class ListExpenseUseCase {
  constructor (
    private readonly expenseRepository: ExpenseRepository
  ) {}
  
  public async listExpense ({
    date,
  }: {
    date: string
  }) {
    if (
      !date
    ) {
      throw new Error('Invalid data')
    }

    const expenses = await this.expenseRepository.listExpensesByDate(date)

    return expenses
  }
}