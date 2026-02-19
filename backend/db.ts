import { Pool } from 'pg'
import dotenv from 'dotenv'

dotenv.config()

const isSupabase = process.env.DATABASE_URL?.includes('supabase')
const connectionUrl = process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5002/sdgp'

// Remove ?sslmode=require from URL if present (handled by ssl config below)
const cleanUrl = connectionUrl.split('?')[0]

const pool = new Pool({
  connectionString: cleanUrl,
  ssl: isSupabase ? { rejectUnauthorized: false } : false
})

const query = (text: string, params?: unknown[]) => pool.query(text, params)

export { pool, query }
export default { pool, query }
