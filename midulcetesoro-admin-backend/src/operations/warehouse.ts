import { AppDataSource } from '../clients/data-source'

export const warehouseLimits = { temperature: 28, humidity: 65 }
const intervalMs = 10_000
const historySize = 180

export function warehouseDecision(temperature: number, humidity: number) {
  return temperature > warehouseLimits.temperature || humidity > warehouseLimits.humidity
    ? 'Solicitar inspección'
    : 'Continuar operación'
}

export async function storeWarehouseReading(now = Date.now()) {
  const slot = Math.floor(now / intervalMs)
  const dayCycle = Math.sin(2 * Math.PI * (slot % 120) / 120)
  const temperature = Number((26.2 + 2.8 * dayCycle + 0.2 * Math.sin(slot * 0.81)).toFixed(1))
  const humidity = Number((61.7 + 6.8 * dayCycle + 1.2 * Math.sin(slot * 0.43)).toFixed(1))
  const db = AppDataSource.getInstance()
  await db.query(
    'INSERT INTO warehouse_reading (slot, temperature, humidity) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE slot = slot',
    [slot, temperature, humidity],
  )
  if (slot % historySize === 0) {
    await db.query('DELETE FROM warehouse_reading WHERE slot < ?', [slot - historySize * 2])
  }
}

export async function warehouseStatus() {
  const rows: { slot: number; temperature: number; humidity: number }[] = await AppDataSource.getInstance()
    .query('SELECT slot, temperature, humidity FROM warehouse_reading ORDER BY slot DESC LIMIT ?', [historySize])
  const readings = rows.reverse().map(row => ({
    temperature: Number(row.temperature),
    humidity: Number(row.humidity),
    measuredAt: new Date(row.slot * intervalMs).toISOString(),
    decision: warehouseDecision(Number(row.temperature), Number(row.humidity)),
  }))
  const current = readings[readings.length - 1] ?? null
  return {
    sensor: 'TH-01',
    area: 'Almacén',
    limits: warehouseLimits,
    intervalSeconds: intervalMs / 1000,
    current,
    online: current !== null && Date.now() - Date.parse(current.measuredAt) < intervalMs * 3,
    readings,
  }
}

export function scheduleWarehouseReadings() {
  setInterval(() => {
    void storeWarehouseReading().catch(() => console.error('No se pudo guardar la lectura del almacén'))
  }, intervalMs).unref()
}
