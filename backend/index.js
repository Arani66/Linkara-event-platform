const express = require('express')
const cors = require('cors')
const dotenv = require('dotenv')

dotenv.config()

const app = express()
app.use(cors())
app.use(express.json())

const authRoutes = require('./routes/auth')
app.use('/api/auth', authRoutes)

app.get('/api/health', (req, res) => res.json({ status: 'ok' }))

const port = process.env.PORT || 5000
app.listen(port, () => console.log(`Backend listening on port ${port}`))
