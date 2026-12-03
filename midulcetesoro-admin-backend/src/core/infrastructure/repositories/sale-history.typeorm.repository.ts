import { Between } from 'typeorm';
import { getUtcRangeFromLocalDateString } from '../../../utils/utils';
import { SaleHistoryRepository } from '../../domain/repositories/sale-history.repository';
import { AppDataSource } from '../../../clients/data-source';
import { SaleHistory } from '../../../entities/sale-history.entity';
import { Messages } from '../../../utils/constants/messages';
import { Loggerfy } from 'loggerfy';

const logger = new Loggerfy()

export class SaleHistoryTypeOrmRepository implements SaleHistoryRepository {
  async listHistoriesByDate({
    date,
    limit,
    offset
  }: {
    date: string
    limit?: number
    offset?: number
  }): Promise<SaleHistory[]> {
    try {
      console.log(date)
      const dataSource = AppDataSource.getInstance()
      const productRepository = dataSource.getRepository(SaleHistory)

      const { startUTC, endUTC } = getUtcRangeFromLocalDateString(date)

      console.log({
        startUTC,
        endUTC
      })

      const historiesFound = await productRepository.find({
        where: {
          registerDatetime: Between(startUTC, endUTC)
        },
        order: {
          registerDatetime: 'DESC'
        },
        take: limit,
        skip: offset
      })

      const histories: SaleHistory[] = historiesFound.map(history => {
        return {
          id: history.id,
          paymentMethodName: history.paymentMethodName,
          paymentTypeName: history.paymentTypeName,
          productCategoryName: history.productCategoryName,
          productName: history.productName,
          productPrice: history.productPrice,
          productQuantity: history.productQuantity,
          registerDateTime: history.registerDatetime,
          ticketCode: history.ticketCode,
          registerDatetime: history.registerDatetime
        }
      })

      return histories
    } catch (err) {
      console.log(err)
      const error = err as Error
      logger
        .error()
        .setCode('SaleHistoryTypeOrmRepository.listHistoriesByDate')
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