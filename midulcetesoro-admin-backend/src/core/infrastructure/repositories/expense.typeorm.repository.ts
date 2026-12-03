import { v4 as uuid } from 'uuid'
import { AppDataSource } from '../../../clients/data-source'
import { ExpenseRepository } from '../../domain/repositories/expense.repository'
import { Expense } from '../../domain/models/expense'
import { Expense as ExpenseEntity } from '../../../entities/expense.entity'
import { convertPeruToUtc } from '../../../utils/utils'
import { Between } from 'typeorm'
import { Loggerfy } from 'loggerfy'
import { Messages } from '../../../utils/constants/messages'

const logger = new Loggerfy()

export class ExpenseTypeOrmRepository implements ExpenseRepository {
  async getTotalExpenses({
    date,
    reportTimeRange
  }: { date: string; reportTimeRange: 'day' | 'month' }): Promise<number> {
    try {
      const dataSource = AppDataSource.getInstance()
      const expenseRepository = dataSource.getRepository(ExpenseEntity)

      let startDate: Date
      let endDate: Date

      const baseDate = convertPeruToUtc(new Date(date))

      if (reportTimeRange === 'day') {
        // Rango de un día
        startDate = baseDate
        endDate = new Date(startDate)
        endDate.setDate(startDate.getDate() + 1)
      } else {
        // Rango de todo el mes de la fecha indicada
        startDate = convertPeruToUtc(new Date(baseDate.getFullYear(), baseDate.getMonth(), 1))
        endDate = convertPeruToUtc(new Date(baseDate.getFullYear(), baseDate.getMonth() + 1, 1))
      }

      const { totalAmount } = await expenseRepository
        .createQueryBuilder('expense')
        .select('SUM(expense.amount)', 'totalAmount')
        .where('expense.registerDatetime BETWEEN :start AND :end', {
          start: startDate,
          end: endDate
        })
        .getRawOne();

      return totalAmount
    } catch (error: any) {
      console.log(error)

      if (error.code === 'ETIMEDOUT') {
        throw new Error('ETIMEDOUT')
      }

      if (error.code === 'ECONNREFUSED') {
        throw new Error('ECONNREFUSED')
      }

      throw new Error('Uncontrolled error')
    }
  }
  async listExpensesByDate(date: string): Promise<Expense[]> {
    try {
      const dateFromLocalDate = convertPeruToUtc(new Date(date))
      const startDate = dateFromLocalDate
      const endDate = new Date(startDate)
      endDate.setDate(startDate.getDate() + 1)
      const dataSource = AppDataSource.getInstance()
      const expenseRepository = dataSource.getRepository(ExpenseEntity)
      const expenses = await expenseRepository.find({
        where: {
          registerDatetime: Between(startDate, endDate)
        }
      })
      return expenses.map(expense => ({
        id: expense.id,
        user: expense.user,
        registerDatetime: expense.registerDatetime,
        amount: expense.amount,
        location: expense.location,
        source: expense.source,
        description: expense.description
      }))
    } catch (err: any) {
      console.log(err)
      const error = err as Error
      logger
        .error()
        .setCode('ExpenseTypeOrmRepository.listExpensesByDate')
        .setDetail('Error processing request')
        .setMessage('Error processing request')
        .setMetadata({
          message: error.message
        })
        .write()

      throw new Error(Messages.UNCONTROLLER_ERROR)
    }
  }

  async saveExpense({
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
  }): Promise<void> {
    try {
      const dataSource = AppDataSource.getInstance()
      const expenseRepository = dataSource.getRepository(ExpenseEntity)
      const expense = new ExpenseEntity()
      expense.id = uuid()
      expense.user = user
      expense.amount = amount
      expense.location = location
      expense.source = source
      expense.description = description
      await expenseRepository.save(expense)
    } catch (err: any) {
      console.log(err)
      const error = err as Error
      logger
        .error()
        .setCode('ExpenseTypeOrmRepository.saveExpense')
        .setDetail('Error processing request')
        .setMessage('Error processing request')
        .setMetadata({
          message: error.message
        })
        .write()

      throw new Error(Messages.UNCONTROLLER_ERROR)
    }
  }
}
