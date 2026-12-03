import { StatisticRepository } from "../domain/repositories/statistic.repository"

export class GetStatisticUseCase {
  constructor (
    private readonly statisticRepository: StatisticRepository
  ) {}
  
  public async getStatistic ({
    date,
    reportTimeRange,
    reportType,
    productName,
    categoryName
  }: {
    date: string
    reportTimeRange: string
    reportType: string
    productName?: string
    categoryName?: string
  }) {
    if (
      !reportTimeRange ||
      !date ||
      reportTimeRange !== 'month' &&
      reportTimeRange !== 'day'
    ) {
      throw new Error('Invalid data')
    }

    if (reportTimeRange === 'month') {
      if (
        !reportType ||
        reportType !== 'unity' &&
        reportType !== 'money'
      ) {
        throw new Error('Invalid data')
      }

      const reportTypeNumber = reportType === 'unity' ? 0 : 1

      if (productName) {
        const statistics = await this.statisticRepository.getSaleStatisticByProductName(date, reportTypeNumber,productName)
        return statistics
      }

      if (categoryName) {
        const [statistics] = await Promise.all([
          this.statisticRepository.getSaleStatisticByCategory(date, reportTypeNumber,categoryName)
        ])

        return statistics
      }

      const statistics = await this.statisticRepository.getSaleStatistic(date, reportTypeNumber)
      return statistics
    }

    const statistics = await this.statisticRepository.getStatistic(date)

    return statistics
  }
}