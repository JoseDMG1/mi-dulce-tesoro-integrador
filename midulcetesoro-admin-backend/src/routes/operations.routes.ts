import { Router, type NextFunction, type Request, type Response } from 'express'
import { warehouseStatus } from '../operations/warehouse'
import { isPeriod } from '../operations/financial'
import { CloseError, closingCsv, createDraft, getClosing, reviewDraft } from '../operations/closing'

import { getPeruLocalDate } from '../utils/utils'

const router = Router()
router.use((_req, res, next) => {
  res.set('Cache-Control', 'no-store')
  next()
})

type Action = (req: Request, res: Response, next: NextFunction) => Promise<unknown>
const run = (action: Action) => (req: Request, res: Response, next: NextFunction) => {
  void action(req, res, next).catch(next)
}

router.get('/warehouse', run(async (_req, res) => res.json(await warehouseStatus())))
router.param('period', (_req, res, next, period) => {
  if (!isPeriod(period) || period < '2000-01' || period > getPeruLocalDate().slice(0, 7)) {
    res.status(400).json({ message: 'Selecciona un período válido hasta el mes actual.' })
    return
  }
  next()
})
router.get('/closing/:period', run(async (req, res) => res.json(await getClosing(req.params.period))))
router.post('/closing/:period/drafts', run(async (req, res) => res.status(201).json(await createDraft(req.params.period))))
router.post('/closing/:period/drafts/:id/review', run(async (req, res) => {
  const { action, observation } = req.body
  if ((action !== 'approved' && action !== 'rejected') || typeof observation !== 'string' ||
      observation.trim().length < 1 || observation.trim().length > 500 ||
      !/^[a-f0-9-]{36}$/.test(req.params.id)) {
    return res.status(400).json({ message: 'Indica la decisión y escribe una observación de hasta 500 caracteres.' })
  }
  await reviewDraft(req.params.period, req.params.id, action, observation.trim())
  return res.status(204).end()
}))
router.get('/closing/:period/csv', run(async (req, res) => {
  const { period } = req.params
  const { approved } = await getClosing(period)
  if (!approved) return res.status(409).json({ message: 'Aprueba el cierre antes de descargarlo.' })
  return res.type('text/csv; charset=utf-8').attachment(`cierre-${period}.csv`).send(closingCsv(approved))
}))
router.use((error: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (error instanceof CloseError) {
    res.status(error.status).json({ message: error.message })
    return
  }
  console.error('Error en operaciones', (error as { code?: string }).code)
  res.status(500).json({ message: 'La operación no se pudo completar. Vuelve a intentarlo.' })
})

export default router
