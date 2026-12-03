import { SaleHistoryModel } from '../models/sale-history.model'

export interface SaleHistoryRepository {
  listHistoriesByDate ({
    date,
    limit,
    offset
  }: {
    date: string
    limit?: number
    offset?: number
  }): Promise<SaleHistoryModel[]>
}
