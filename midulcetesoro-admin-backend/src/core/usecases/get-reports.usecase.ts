import { StatisticRepository } from "../domain/repositories/statistic.repository";
import { ReportRepository } from "../domain/repositories/report.repository"

export class GetReportsUseCase {
  constructor (
    private readonly statisticRepository: StatisticRepository,
    private readonly reportRepository: ReportRepository
  ) {}
  
  public async getStatistic ({
    date,
    categoryName
  }: {
    date: string
    categoryName: string
  }) {
    if (
      !date ||
      !categoryName
    ) {
      throw new Error('Invalid data')
    }

    const salesHistories = await this.statisticRepository.getSalesByMonthAndCategory(date, categoryName)

    const today = new Date()

    const reportBuffer = await this.reportRepository.generateExcelReportOfHistories({
      histories: salesHistories,
      categoryName,
      date: today.toDateString()
    })

    return reportBuffer
  }
}