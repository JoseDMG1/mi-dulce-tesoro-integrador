import ExcelJS from 'exceljs'
import { ReportRepository } from '../../domain/repositories/report.repository';

export class ReportLibraryRepository implements ReportRepository {
  async generateExcelReportOfHistories({
    categoryName,
    histories,
    date
  }: {
    categoryName: string,
    date: string,
    histories: {
      registerDatetime: string
      productName: string
      productQuantity: number
      productPrice: number
      totalAmount: number
    }[]
  }): Promise<Buffer> {
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet(`${date} => ${categoryName}`);

    sheet.columns = [
      { header: 'Fecha', key: 'date', width: 25 },
      { header: 'Producto', key: 'product', width: 30 },
      { header: 'Cantidad', key: 'quantity', width: 15 },
      { header: 'Precio Unitario', key: 'unitPrice', width: 15 },
      { header: 'Monto Total', key: 'totalAmount', width: 15 },
    ];

    histories.map(hisotry => {
      sheet.addRow({
        date: hisotry.registerDatetime,
        product: hisotry.productName,
        quantity: hisotry.productQuantity,
        unitPrice: hisotry.productPrice,
        totalAmount: hisotry.totalAmount
      });

      sheet.getColumn('unitPrice').numFmt = '"S/." #,##0.00'
      sheet.getColumn('totalAmount').numFmt = '"S/." #,##0.00'

      sheet.getColumn('date').alignment = { horizontal: 'left' };
      sheet.getColumn('product').alignment = { horizontal: 'left' };
      sheet.getColumn('quantity').alignment = { horizontal: 'left' };
      sheet.getColumn('unitPrice').alignment = { horizontal: 'left' };
      sheet.getColumn('totalAmount').alignment = { horizontal: 'left' };
    })

    const buffer = await workbook.xlsx.writeBuffer()

    return Buffer.from(buffer)
  }
}