import { ExpenseRepository } from "../domain/repositories/expense.repository";

export class ExpenseStatisticUseCase {
  constructor (
    private readonly expenseRepository: ExpenseRepository
  ) {}
  
  public async execute ({
    date,
    reportTimeRange
  }: {
    date: string
    reportTimeRange: 'day' | 'month'
  }) {
    if (
      !date ||
      !reportTimeRange ||
      reportTimeRange !== 'day' &&
      reportTimeRange !== 'month'
    ) {
      throw new Error('Invalid data')
    }

    const totalExpenses = await this.expenseRepository.getTotalExpenses({ date, reportTimeRange })

    return totalExpenses
  }
}