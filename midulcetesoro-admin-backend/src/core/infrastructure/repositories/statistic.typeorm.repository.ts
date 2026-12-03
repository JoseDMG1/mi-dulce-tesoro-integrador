import { Between } from 'typeorm';
import { convertPeruToUtc } from '../../../utils/utils';
import { AppDataSource } from '../../../clients/data-source';
import { Sale as SaleEntity } from '../../../entities/sale.entity';
import { StatisticRepository } from '../../domain/repositories/statistic.repository';

export class StatisticTypeOrmRepository implements StatisticRepository {
  async getSalesByMonthAndCategory(date: string, category: string): Promise<{
    registerDatetime: string
    productName: string
    productQuantity: number
    productPrice: number
    totalAmount: number
  }[]> {
    try {
      const dataSource = AppDataSource.getInstance()

      const dateToFind = convertPeruToUtc(new Date(date))

      const [results] = await dataSource.query('CALL get_sales_by_month_and_category(?, ?, ?)', [dateToFind.getFullYear(), dateToFind.getMonth() + 1, category])

      return results
    } catch (error: any) {
      console.log(error)
      if (error.code === 'ETIMEDOUT') {
        throw new Error('ETIMEDOUT')
      }

      if (error.code === 'ECONNREFUSED') {
        throw new Error('ECONNREFUSED')
      }

      throw new Error('Uncontroller error')
    }
  }

  async getSaleStatisticByCategory(date: string, reportType: number, category: string): Promise<{ products: { productName: string; totalQuantitySale: number; totalAmountSale: number; }[]; paymentMethods: { paymentMethodName: string; totalQuantitySale: number; totalAmountSale: number; }[]; }> {
    try {
      const dataSource = AppDataSource.getInstance()

      const dateToFind = convertPeruToUtc(new Date(date))

      const [ productSaleSummary ] = await dataSource.query('CALL get_sales_summary_by_month_and_category(?, ?, ?, ?)', [dateToFind.getFullYear(), dateToFind.getMonth() + 1, reportType, category])
      const [ paymentMethodSaleSummary ] = await dataSource.query('CALL get_sales_summary_by_month_and_payment_method_and_category(?, ?, ?)', [dateToFind.getFullYear(), dateToFind.getMonth() + 1, category])

      return {
        products: productSaleSummary,
        paymentMethods: paymentMethodSaleSummary
      }
    } catch (error: any) {
      console.log(error)
      if (error.code === 'ETIMEDOUT') {
        throw new Error('ETIMEDOUT')
      }

      if (error.code === 'ECONNREFUSED') {
        throw new Error('ECONNREFUSED')
      }

      throw new Error('Uncontroller error')
    }
  }

  async getSaleStatisticByProductName(date: string, reportType: number, productName: string): Promise<{ products: { productName: string; totalQuantitySale: number; totalAmountSale: number; }[]; paymentMethods: { paymentMethodName: string; totalQuantitySale: number; totalAmountSale: number; }[]; }> {
    try {
      const dataSource = AppDataSource.getInstance()

      const dateToFind = convertPeruToUtc(new Date(date))

      const [ productSaleSummary ] = await dataSource.query('CALL get_sales_summary_by_month(?, ?, ?, ?)', [dateToFind.getFullYear(), dateToFind.getMonth() + 1, reportType, productName])
      const [ paymentMethodSaleSummary ] = await dataSource.query('CALL get_sales_summary_by_month_and_payment_method(?, ?, ?)', [dateToFind.getFullYear(), dateToFind.getMonth() + 1, productName])

      return {
        products: productSaleSummary,
        paymentMethods: paymentMethodSaleSummary
      }
    } catch (error: any) {
      console.log(error)
      if (error.code === 'ETIMEDOUT') {
        throw new Error('ETIMEDOUT')
      }

      if (error.code === 'ECONNREFUSED') {
        throw new Error('ECONNREFUSED')
      }

      throw new Error('Uncontroller error')
    }
  }

  async getSaleStatistic(date: string, reportType: number): Promise<{ products: { productName: string; totalQuantitySale: number; totalAmountSale: number; }[]; paymentMethods: { paymentMethodName: string; totalQuantitySale: number; totalAmountSale: number; }[]; }> {
    try {
      const dataSource = AppDataSource.getInstance()
      const dateToFind = convertPeruToUtc(new Date(date))

      const [ productSaleSummary ] = await dataSource.query('CALL get_sales_summary_by_month(?, ?, ?, ?)', [dateToFind.getFullYear(), dateToFind.getMonth() + 1, reportType, null])
      const [ paymentMethodSaleSummary ] = await dataSource.query('CALL get_sales_summary_by_month_and_payment_method(?, ?, ?)', [dateToFind.getFullYear(), dateToFind.getMonth() + 1, null])

      return {
        products: productSaleSummary,
        paymentMethods: paymentMethodSaleSummary
      }
    } catch (error: any) {
      console.log(error)
      if (error.code === 'ETIMEDOUT') {
        throw new Error('ETIMEDOUT')
      }

      if (error.code === 'ECONNREFUSED') {
        throw new Error('ECONNREFUSED')
      }

      throw new Error('Uncontroller error')
    }
  }

  async getStatistic(date: string): Promise<{
    totalSales: number
    transferencyTotalAmount: number
    cashTotalAmount: number
    totalAmount: number
  }> {
    try {
      const dataSource = AppDataSource.getInstance()
      const SaleRepository = dataSource.getRepository(SaleEntity)
      const dateFromLocalDate = convertPeruToUtc(new Date(date))
      const startDate = dateFromLocalDate
      const endDate = new Date(startDate)
      endDate.setDate(startDate.getDate() + 1)

      const SalesCashFound = await SaleRepository.find({
        where: {
          registerDatetime: Between(startDate, endDate),
          paymentMethod: {
            id: 'C'
          }
        }
      })

      const SalesTransferFound = await SaleRepository.find({
        where: {
          registerDatetime: Between(startDate, endDate),
          paymentMethod: {
            id: 'T'
          }
        }
      })

      const cashTotalAmount = SalesCashFound.reduce((accum, Sale) => accum + Number(Sale.totalAmount),0)
      const transferencyTotalAmount = SalesTransferFound.reduce((accum, Sale) => accum + Number(Sale.totalAmount),0)
      const totalAmount = cashTotalAmount + transferencyTotalAmount
      const totalSales = SalesCashFound.length + SalesTransferFound.length
      
      return {
        cashTotalAmount,
        transferencyTotalAmount,
        totalAmount,
        totalSales
      }
    } catch (error: any) {
      console.log(error)
      if (error.code === 'ETIMEDOUT') {
        throw new Error('ETIMEDOUT')
      }

      if (error.code === 'ECONNREFUSED') {
        throw new Error('ECONNREFUSED')
      }

      throw new Error('Uncontroller error')
    }
  }
}