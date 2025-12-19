import { Pool } from 'pg'
import dotenv from 'dotenv'

dotenv.config()

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5002/sdgp'
})

const query = (text: string, params?: unknown[]) => pool.query(text, params)

export { pool, query }
export default { pool, query }
