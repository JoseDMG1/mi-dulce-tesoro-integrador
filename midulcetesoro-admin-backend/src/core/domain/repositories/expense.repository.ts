import { Expense } from '../../../entities/expense.entity'

export interface ExpenseRepository {
  listExpensesByDate (date: string): Promise<Expense[]>
  saveExpense({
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
  }): Promise<void>
  getTotalExpenses({
    date,
    reportTimeRange
  }: {
    date: string
    reportTimeRange: 'day' | 'month'
  }): Promise<number>
}