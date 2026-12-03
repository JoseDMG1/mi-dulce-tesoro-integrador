import { AppDataSource } from '../clients/data-source'
import { getPeruLocalDate } from '../utils/utils'
import { storeWarehouseReading } from './warehouse'

export async function setupOperations() {
  const db = AppDataSource.getInstance()
  await db.query(`CREATE TABLE IF NOT EXISTS warehouse_reading (
    slot BIGINT UNSIGNED PRIMARY KEY, temperature DECIMAL(4,1) NOT NULL, humidity DECIMAL(4,1) NOT NULL
  ) ENGINE=InnoDB`)
  await db.query(`CREATE TABLE IF NOT EXISTS monthly_close (
    period CHAR(7) PRIMARY KEY, approved_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    observation VARCHAR(500) NOT NULL, snapshot JSON NOT NULL,
    draft_id CHAR(36) DEFAULT NULL
  ) ENGINE=InnoDB`)
  await db.query(`CREATE TABLE IF NOT EXISTS close_draft (
    id CHAR(36) PRIMARY KEY, period CHAR(7) NOT NULL, created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    status ENUM('draft','rejected','approved') NOT NULL DEFAULT 'draft',
    observation VARCHAR(500), analysis TEXT, analysis_source VARCHAR(30),
    snapshot JSON NOT NULL, reviewed_at TIMESTAMP(3) NULL, INDEX (period, created_at)
  ) ENGINE=InnoDB`)
  if (process.env.SEED_BUSINESS_DATA === 'true') await seedBusinessYear()
  await storeWarehouseReading()
}

export async function seedBusinessYear() {
  const now = new Date()
  const today = getPeruLocalDate(now)
  const registerTime = (day: string, minutes: number) => {
    const scheduled = Date.parse(day + 'T05:00:00Z') + minutes * 60_000
    return new Date(Math.min(scheduled, now.getTime())).toISOString().slice(0, 19).replace('T', ' ')
  }
  const db = AppDataSource.getInstance()
  await db.query(`CREATE TABLE IF NOT EXISTS sample_day (day DATE PRIMARY KEY) ENGINE=InnoDB`)
  await db.transaction(async transaction => {
    const products: { id: string; name: string; price: number; category: string }[] = await transaction.query(
      `SELECT p.id, p.name, p.price, c.name category FROM product p
       JOIN category c ON c.id = p.categoryId WHERE p.id LIKE 'prod-%' ORDER BY p.id`,
    )
    if (products.length === 0) throw new Error('No hay productos para cargar el año de demostración')
    const start = Date.parse(today.slice(0, 4) + '-01-01')
    const last = Date.parse(today)
    for (let instant = start; instant <= last; instant += 86_400_000) {
      const day = new Date(instant).toISOString().slice(0, 10)
      const marker = await transaction.query('INSERT IGNORE INTO sample_day (day) VALUES (?)', [day])
      if (!marker.affectedRows) continue
      const index = (instant - start) / 86_400_000
      for (let order = 0; order < 4; order++) {
        const lines = [0, 1].map(line => ({
          product: products[(index + 2 * order + line) % products.length],
          quantity: 1 + (index + order + line) % 6,
        }))
        const total = lines.reduce((sum, line) => sum + Math.round(line.product.price * 100) * line.quantity, 0)
        const taxable = Math.round(total / 1.18)
        const ticket = `MDT-${day.replace(/-/g, '')}-${order + 1}`
        const time = registerTime(day, 9 * 60 + 135 * order + (index * 17 + order * 13) % 54)
        const transfer = (index + order) % 3 === 0
        const sale = await transaction.query(
          `INSERT INTO sale (ticketCode, paymentMethodId, paymentTypeId, taxedOperation, igv, totalAmount, registerDatetime)
           VALUES (?, ?, 'B', ?, ?, ?, ?)`,
          [ticket, transfer ? 'T' : 'C', taxable / 100, (total - taxable) / 100, total / 100, time],
        )
        for (const [line, { product, quantity }] of lines.entries()) {
          const id = `${ticket}-${line + 1}`
          await transaction.query(
            'INSERT INTO sale_product (id, saleId, productId, productQuantity) VALUES (?, ?, ?, ?)',
            [id, sale.insertId, product.id, quantity],
          )
          await transaction.query(
            `INSERT INTO sale_history (id, ticketCode, productName, productPrice, productCategoryName,
             paymentMethodName, paymentTypeName, registerDatetime, productQuantity)
             VALUES (?, ?, ?, ?, ?, ?, 'Boleta', ?, ?)`,
            [id, ticket, product.name, product.price, product.category, transfer ? 'Transferencia' : 'Efectivo', time, quantity],
          )
        }
      }
      await transaction.query(
        `INSERT INTO expense (id, amount, description, location, registerDatetime, source, \`user\`)
         VALUES (?, ?, ?, 'Tumbes', ?, ?, 'Administración')`,
        [`MDT-${day}`, 64 + (index % 27) * 3.4, ['Harina y azúcar', 'Lácteos y huevos', 'Cacao y cobertura', 'Envases'][index % 4],
          registerTime(day, 8 * 60 + (index * 11) % 90), index % 2 ? 'Banco' : 'Efectivo'],
      )
    }
  })
}
