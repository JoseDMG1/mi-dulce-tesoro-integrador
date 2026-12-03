export interface StatisticRepository {
  getStatistic(date: string): Promise<{
    totalSales: number
    transferencyTotalAmount: number
    cashTotalAmount: number
    totalAmount: number
  }>
  getSaleStatistic(date: string, reportType: number): Promise<{
    products: {
      productName: string,
      totalQuantitySale: number,
      totalAmountSale: number
    }[],
    paymentMethods: {
      paymentMethodName: string,
      totalQuantitySale: number,
      totalAmountSale: number
    }[]
  }>
  getSaleStatisticByProductName(date: string, reportType: number, productName: string): Promise<{
    products: {
      productName: string,
      totalQuantitySale: number,
      totalAmountSale: number
    }[],
    paymentMethods: {
      paymentMethodName: string,
      totalQuantitySale: number,
      totalAmountSale: number
    }[]
  }>
  getSaleStatisticByCategory(date: string, reportType: number, category: string): Promise<{
    products: {
      productName: string
      totalQuantitySale: number
      totalAmountSale: number
    }[]
    paymentMethods: {
      paymentMethodName: string
      totalQuantitySale: number
      totalAmountSale: number
    }[]
  }>
  getSalesByMonthAndCategory(date: string, category: string): Promise<{
    registerDatetime: string
    productName: string
    productQuantity: number
    productPrice: number
    totalAmount: number
  }[]>
}