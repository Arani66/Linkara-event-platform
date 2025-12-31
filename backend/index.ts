import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import authRoutes from './routes/auth'
import eventCardRoutes from './routes/eventCardOperations'

dotenv.config()

const app = express()
app.use(cors())
app.use(express.json())

app.use('/api/auth', authRoutes)
app.use('/api/event-cards', eventCardRoutes)
app.get('/api/health', (_req, res) => res.json({ status: 'ok' }))

const port = process.env.PORT ? Number(process.env.PORT) : 5001
app.listen(port, () => console.log(`Backend listening on port ${port}`))
