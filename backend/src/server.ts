import express from 'express'
import cors from 'cors'
import { DashboardController } from './controllers/DashboardController'

const app = express()
// Forçar porta 3001
const PORT = 3001

app.use(cors())
app.use(express.json())

const dashboardController = new DashboardController()

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

app.get('/api/dashboard', dashboardController.getStats)

app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Backend rodando OFICIALMENTE na porta ${PORT}`)
})
