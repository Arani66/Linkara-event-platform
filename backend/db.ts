import { Pool } from 'pg'
import dotenv from 'dotenv'

// ✅ Load the correct .env file based on USE_SUPABASE environment variable
if (process.env.USE_SUPABASE === 'true') {
  dotenv.config({ path: '.env.supabase' })
  console.log('[DB] Using Supabase configuration (.env.supabase)')
} else {
  dotenv.config()
  console.log('[DB] Using local configuration (.env)')
}

const connectionUrl = process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5002/sdgp'
const isSupabase = connectionUrl.includes('supabase')

// Remove ?sslmode=require from URL if present (handled by ssl config below)
const cleanUrl = connectionUrl.split('?')[0]

const poolConfig: any = {
  connectionString: cleanUrl,
}

// Configure SSL for Supabase (required for cloud database)
if (isSupabase) {
  poolConfig.ssl = {
    rejectUnauthorized: false,
  }
} else {
  poolConfig.ssl = false
}

console.log('[DB] Connecting to:', cleanUrl.replace(/:[^@]*@/, ':***@'))
console.log('[DB] SSL enabled:', isSupabase)

const pool = new Pool(poolConfig)

pool.on('error', (err) => {
  console.error('[DB Pool Error]', err)
})

const query = (text: string, params?: unknown[]) => pool.query(text, params)

export { pool, query }
export default { pool, query }