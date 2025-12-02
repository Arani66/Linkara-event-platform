const express = require('express')
const router = express.Router()
const db = require('../db')
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')

const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret_change_me'

router.post('/signup', async (req, res) => {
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
    const saltRounds = 10
    const hash = await bcrypt.hash(password, saltRounds)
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
    res.json({ user: { id: user.id, email: user.email }, token })
  } catch (err) {
    if (err.code === '23505') return res.status(409).json({ error: 'Email already exists' })
    console.error(err)
    res.status(500).json({ error: 'Internal server error' })
  }
})

router.post('/signin', async (req, res) => {
  const { email, password } = req.body || {}
  if (!email || !password) return res.status(400).json({ error: 'Email and password required' })
  try {
    const result = await db.query('SELECT id, email, password_hash FROM users WHERE email = $1', [email])
    const user = result.rows[0]
    if (!user) return res.status(401).json({ error: 'Invalid credentials' })
    const match = await bcrypt.compare(password, user.password_hash)
    if (!match) return res.status(401).json({ error: 'Invalid credentials' })
    const token = jwt.sign({ userId: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' })
    res.json({ user: { id: user.id, email: user.email }, token })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Internal server error' })
  }
})

module.exports = router
