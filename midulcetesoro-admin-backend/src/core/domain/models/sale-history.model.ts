export interface SaleHistoryModel {
  id: string
  ticketCode: string
  productName: string
  productPrice: number
  productCategoryName: string
  paymentMethodName: string
  paymentTypeName: string
  registerDatetime: Date
  productQuantity: number
  dni?: string
  ruc?: string
}