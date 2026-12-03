export interface ReportRepository {
  generateExcelReportOfHistories({
    categoryName,
    histories,
    date
  }: {
    categoryName: string,
    date: string
    histories: {
      registerDatetime: string
      productName: string
      productQuantity: number
      productPrice: number
      totalAmount: number
    }[]
  }): Promise<Buffer>
}