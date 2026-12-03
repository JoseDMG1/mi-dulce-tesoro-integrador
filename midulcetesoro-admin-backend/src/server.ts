import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { AppDataSource } from './clients/data-source'
import { Environments } from './environments'
import { authMiddleware } from './middlewares/auth.middleware'
import authRoutes from './routes/auth.routes'
import saleHistoryRoutes from './routes/sale-history.routes'
import productRoutes from './routes/product.routes'
import categoryRoutes from './routes/category.routes'
import statisticRoutes from './routes/statistic.routes'
import reportRoutes from './routes/report.routes'
import expenseRoutes from './routes/expense.routes'
import { localAuthEnabled } from './operations/local-auth'
import trainingRoomRoutes from './routes/training-room.routes'
import operationsRoutes from './routes/operations.routes'
import { setupOperations, seedBusinessYear } from './operations/setup'
import { scheduleWarehouseReadings } from './operations/warehouse'
import chatRoutes from './routes/chat.routes'

const app = express()
const PORT = process.env.PORT || 3000

app.use(cors({
  origin: Environments.CORS_ORIGINS,
  credentials: true,
  methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'id-token', 'X-Refresh-Token', 'Content-Disposition'],
}))

app.use(express.json({ limit: '24kb' }))

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' })
})

app.use('/training-room', express.text({ limit: '4kb' }), trainingRoomRoutes)
app.use('/api/v1', authRoutes)
app.use('/api/v1/sale-histories', authMiddleware, saleHistoryRoutes)
app.use('/api/v1/products', authMiddleware, productRoutes)
app.use('/api/v1/categories', authMiddleware, categoryRoutes)
app.use('/api/v1/statistics', authMiddleware, statisticRoutes)
app.use('/api/v1/reports', authMiddleware, reportRoutes)
app.use('/api/v1/expenses', authMiddleware, expenseRoutes)

app.use('/api/v1/operations', authMiddleware, operationsRoutes)
app.use('/api/v1/chat', authMiddleware, chatRoutes)

async function start() {
  try {
    if (process.env.REQUIRE_PANEL_AUTH === 'true' && !localAuthEnabled) {
      throw new Error('Configura PANEL_EMAIL, PANEL_PASSWORD y JWT_SECRET')
    }
    await AppDataSource.createInstance()
    await setupOperations()
    scheduleWarehouseReadings()
    if (process.env.SEED_BUSINESS_DATA === 'true') {
      setInterval(() => {
        const hour = new Date(Date.now() - 5 * 3_600_000).getUTCHours()
        if (hour === 0) void seedBusinessYear().catch(() => console.error('No se pudo cargar el nuevo día'))
      }, 15 * 60_000).unref()
    }
    console.log('Database connection established')

    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`)
    })
  } catch (err) {
    console.error('Failed to start server:', err)
    process.exit(1)
  }
}

start()
