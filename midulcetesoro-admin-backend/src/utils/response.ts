import { Response } from 'express'

export function sendSuccess<T>(res: Response, data: T, statusCode = 200) {
  return res.status(statusCode).json(data)
}

export function sendError(res: Response, statusCode: number, code: string, message: string) {
  return res.status(statusCode).json({ code, message })
}

export function sendExcelFile(res: Response, buffer: Buffer, filename: string) {
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`)
  return res.send(buffer)
}
