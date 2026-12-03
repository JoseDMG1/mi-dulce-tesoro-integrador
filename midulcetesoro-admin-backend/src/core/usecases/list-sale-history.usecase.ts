import { Messages } from '../../utils/constants/messages'
import { SaleHistoryRepository } from '../domain/repositories/sale-history.repository'

export class ListSaleHistoryUseCase {
  constructor(private readonly saleHistoryRepository: SaleHistoryRepository) {}

  async invoke({
    date,
    limit,
    page
  }: {
    date: string
    limit?: number
    page?: number
  }) {

    
    if (limit && !page) {
      if (limit === 0) {
        throw new Error(Messages.LIMIT_NOT_ZERO)
      }

      if (!page) {
        throw new Error(Messages.MUST_SPEFICY_PAGE)
      }

      if (page === 0) {
        throw new Error(Messages.PAGE_NOT_ZERO)
      }
    }

    const usersFound = await this.saleHistoryRepository.listHistoriesByDate({
      date,
      limit,
      offset: limit ? Number((limit || 0) * (page! - 1) || 0) : undefined
    })

    return usersFound
  }
}
