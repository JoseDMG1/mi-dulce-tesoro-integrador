import type { EntityManager } from 'typeorm'
import { AppDataSource } from '../clients/data-source'

export function isDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(value)
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
}

export function isPeriod(value: unknown): value is string {
  return typeof value === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(value)
}

export function nextDay(date: string) {
  return new Date(Date.parse(date) + 86_400_000).toISOString().slice(0, 10)
}

export function monthEnd(period: string) {
  const date = new Date(period + '-01')
  date.setUTCMonth(date.getUTCMonth() + 1)
  return date.toISOString().slice(0, 10)
}

export async function financialSnapshot(from: string, until: string, db = AppDataSource.getInstance().manager) {
  const bounds = [`${from} 05:00:00`, `${until} 05:00:00`]
  const sales = await db.query(`
    SELECT id, ticketCode, paymentMethodId, totalAmount, registerDatetime
    FROM sale WHERE registerDatetime >= ? AND registerDatetime < ? ORDER BY id`, bounds) as {
    id: number; ticketCode: string; paymentMethodId: string; totalAmount: number; registerDatetime: Date;
  }[]
  const expenses = await db.query(`
    SELECT id, amount, description, source, registerDatetime
    FROM expense WHERE registerDatetime >= ? AND registerDatetime < ? ORDER BY id`, bounds) as {
    id: string; amount: number; description: string; source: string; registerDatetime: Date;
  }[]
  return {
    from, through: new Date(Date.parse(until) - 86_400_000).toISOString().slice(0, 10),
    salesCents: sales.reduce((total, row) => total + Math.round(row.totalAmount * 100), 0),
    expensesCents: expenses.reduce((total, row) => total + Math.round(row.amount * 100), 0),
    tickets: sales.length,
    expenseCount: expenses.length,
    sales, expenses,
  }
}

export async function breakdown(from: string, until: string, db: EntityManager) {
  const bounds = [`${from} 05:00:00`, `${until} 05:00:00`]
  return db.query(`
    SELECT productName product, productCategoryName category, paymentMethodName payment,
      SUM(productQuantity) units, ROUND(SUM(productPrice * productQuantity), 2) soles
    FROM sale_history WHERE registerDatetime >= ? AND registerDatetime < ?
    GROUP BY productName, productCategoryName, paymentMethodName ORDER BY soles DESC LIMIT 60`, bounds)
}
