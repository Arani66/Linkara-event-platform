import { Router, Request, Response } from 'express'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import db from '../db'

type SignupBody = {
  email?: string
  password?: string
  first_name?: string
  role?: string
  company_name?: string
  club_name?: string
  proof_of_community?: string
  psychographic?: unknown
  interests?: unknown
}

type SigninBody = {
  email?: string
  password?: string
}

const router = Router()
const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret_change_me'
const SALT_ROUNDS = 10

router.post('/signup', async (req: Request<{}, {}, SignupBody>, res: Response) => {
  const {
    email,
    password,
    first_name,
    role,
    company_name,
    club_name,
    proof_of_community,
    psychographic,
    interests
  } = req.body || {}

  if (!email || !password) return res.status(400).json({ error: 'Email and password required' })

  try {
    const hash = await bcrypt.hash(password, SALT_ROUNDS)
    const result = await db.query(
      `INSERT INTO users (email, password_hash, first_name, role, company_name, club_name, proof_of_community, psychographic, interests)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8::jsonb,$9::jsonb)
       RETURNING id, email, first_name, role, company_name, club_name, proof_of_community, psychographic, interests, created_at`,
      [
        email,
        hash,
        first_name || null,
        role || null,
        company_name || null,
        club_name || null,
        proof_of_community || null,
        psychographic ? JSON.stringify(psychographic) : null,
        interests ? JSON.stringify(interests) : null
      ]
    )

    const user = result.rows[0]
    const token = jwt.sign({ userId: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' })
    return res.json({ user: { id: user.id, email: user.email }, token })
  } catch (err) {
    const pgError = err as { code?: string }
    if (pgError.code === '23505') return res.status(409).json({ error: 'Email already exists' })
    console.error(err)
    return res.status(500).json({ error: 'Internal server error' })
  }
})

router.post('/signin', async (req: Request<{}, {}, SigninBody>, res: Response) => {
  const { email, password } = req.body || {}
  if (!email || !password) return res.status(400).json({ error: 'Email and password required' })

  try {
    const result = await db.query('SELECT id, email, password_hash FROM users WHERE email = $1', [email])
    const user = result.rows[0]
    if (!user) return res.status(401).json({ error: 'Invalid credentials' })

    const match = await bcrypt.compare(password, user.password_hash)
    if (!match) return res.status(401).json({ error: 'Invalid credentials' })

    const token = jwt.sign({ userId: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' })
    return res.json({ user: { id: user.id, email: user.email }, token })
  } catch (err) {
    console.error(err)
    return res.status(500).json({ error: 'Internal server error' })
  }
})

export default router
