import { createHash, randomUUID } from 'node:crypto'
import { AppDataSource } from '../clients/data-source'
import { DeepSeekClient } from '../clients/deepseek.client'
import { Environments } from '../environments'
import { financialSnapshot, monthEnd } from './financial'

export class CloseError extends Error {
  constructor(message: string, readonly status: number) {
    super(message)
  }
}

type Source = Awaited<ReturnType<typeof financialSnapshot>>

function closeSummary(source: Source, period: string) {
  if (!source.tickets) throw new CloseError('El período no tiene ventas. El cierre se detuvo.', 422)
  const tickets = new Set(source.sales.map(sale => sale.ticketCode.trim()))
  if (tickets.has('') || tickets.size !== source.tickets ||
      source.sales.some(sale => !Number.isFinite(sale.totalAmount) || sale.totalAmount <= 0) ||
      source.expenses.some(expense => !Number.isFinite(expense.amount) || expense.amount <= 0)) {
    throw new CloseError('Hay tickets duplicados o importes inválidos. Revisa el origen del período.', 422)
  }
  return {
    period, salesCents: source.salesCents, expensesCents: source.expensesCents,
    balanceCents: source.salesCents - source.expensesCents, tickets: source.tickets,
    expenseCount: source.expenseCount,
    version: createHash('sha256').update(JSON.stringify(source)).digest('hex'),
  }
}

type ApprovedClose = {
  snapshot: ReturnType<typeof closeSummary>
  observation: string
  approvedAt: Date
  draftId: string
}

const format = (cents: number) => 'S/ ' + (cents / 100).toFixed(2)

export async function createDraft(period: string) {
  const db = AppDataSource.getInstance()
  const approved = await db.query('SELECT period FROM monthly_close WHERE period = ?', [period])
  if (approved.length) throw new CloseError('El período ya tiene un cierre aprobado.', 409)
  const summary = closeSummary(await financialSnapshot(period + '-01', monthEnd(period)), period)
  let analysis = `Ventas de ${format(summary.salesCents)} en ${summary.tickets} tickets, gastos de ${format(summary.expensesCents)} y saldo operativo de ${format(summary.balanceCents)}. Revisa el período antes de aprobar.`
  let analysisSource = 'Resumen automático'
  if (Environments.DEEPSEEK_ENABLED) {
    try {
      analysis = await DeepSeekClient.chat({
        system: 'Redacta en español un análisis breve para la revisión humana del cierre mensual. Usa solo los importes y cantidades proporcionados. Explica el saldo operativo y sugiere una revisión concreta. No declares que fue aprobado, no inventes tendencias ni lo trates como utilidad contable.',
        messages: [{ role: 'user', content: JSON.stringify({
          period, tickets: summary.tickets, sales: format(summary.salesCents),
          expenses: format(summary.expensesCents), balance: format(summary.balanceCents),
        }) }],
        maxTokens: 240,
      })
      analysisSource = 'DeepSeek'
    } catch {
      // El borrador sigue disponible para revisión.
    }
  }
  const id = randomUUID()
  await db.query(
    'INSERT INTO close_draft (id, period, analysis, analysis_source, snapshot) VALUES (?, ?, ?, ?, ?)',
    [id, period, analysis, analysisSource, JSON.stringify(summary)],
  )
  return { id, ...summary, analysis, analysisSource, status: 'draft' }
}

export async function reviewDraft(period: string, id: string, action: 'approved' | 'rejected', observation: string) {
  try {
    await AppDataSource.getInstance().transaction('REPEATABLE READ', async transaction => {
      const [draft] = await transaction.query(
        'SELECT status, snapshot FROM close_draft WHERE id = ? AND period = ? FOR UPDATE', [id, period],
      )
      if (!draft) throw new CloseError('No se encontró esa versión del borrador.', 404)
      if (draft.status !== 'draft') throw new CloseError('Esta versión ya fue revisada.', 409)
      if (action === 'approved') {
        const latest = closeSummary(await financialSnapshot(period + '-01', monthEnd(period), transaction), period)
        if (latest.version !== draft.snapshot.version) {
          throw new CloseError('Los datos cambiaron desde la generación. Genera un nuevo borrador.', 409)
        }
        await transaction.query(
          'INSERT INTO monthly_close (period, observation, snapshot, draft_id) VALUES (?, ?, ?, ?)',
          [period, observation, JSON.stringify(latest), id],
        )
      }
      await transaction.query(
        'UPDATE close_draft SET status = ?, observation = ?, reviewed_at = CURRENT_TIMESTAMP(3) WHERE id = ?',
        [action, observation, id],
      )
    })
  } catch (error) {
    if ((error as { code?: string }).code === 'ER_DUP_ENTRY') {
      throw new CloseError('El período ya tiene un cierre aprobado.', 409)
    }
    throw error
  }
}

export async function getClosing(period: string) {
  const db = AppDataSource.getInstance()
  const [approved]: ApprovedClose[] = await db.query(
    'SELECT snapshot, observation, approved_at approvedAt, draft_id draftId FROM monthly_close WHERE period = ?', [period],
  )
  const versions = await db.query(
    `SELECT id, status, created_at createdAt, reviewed_at reviewedAt, observation, analysis,
            analysis_source analysisSource, snapshot
     FROM close_draft WHERE period = ? ORDER BY created_at DESC, id DESC LIMIT 25`, [period],
  )
  return { approved: approved ?? null, versions }
}

export function closingCsv(approved: ApprovedClose) {
  const { snapshot, observation, approvedAt, draftId } = approved
  const cell = (value: unknown) => {
    const text = String(value ?? '')
    const safe = typeof value === 'string' && /^[\s]*[=+@-]/.test(text) ? "'" + text : text
    return '"' + safe.replace(/"/g, '""') + '"'
  }
  return '\uFEFF' + [
    ['Período', 'Ventas PEN', 'Gastos PEN', 'Saldo operativo PEN', 'Tickets', 'Versión', 'Aprobado en UTC', 'Observación'],
    [snapshot.period, format(snapshot.salesCents).slice(3), format(snapshot.expensesCents).slice(3),
      format(snapshot.balanceCents).slice(3), snapshot.tickets, draftId, new Date(approvedAt).toISOString(), observation],
  ].map(row => row.map(cell).join(',')).join('\r\n') + '\r\n'
}
