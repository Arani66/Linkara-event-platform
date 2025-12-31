import { Router, Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'
import db from '../db'

const router = Router()
const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret_change_me'

// Middleware to verify JWT token
interface AuthRequest extends Request {
  userId?: number
}

const authMiddleware = (req: AuthRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized' })
  }

  const token = authHeader.substring(7)
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { userId: number }
    req.userId = decoded.userId
    next()
  } catch (err) {
    return res.status(401).json({ error: 'Invalid token' })
  }
}

// Create a new event card
router.post('/', authMiddleware, async (req: AuthRequest, res: Response) => {
  const { title, description, category, location, event_date, event_time, image_url, club_name } = req.body

  if (!title) {
    return res.status(400).json({ error: 'Title is required' })
  }

  try {
    const result = await db.query(
      `INSERT INTO event_cards (title, description, category, location, event_date, event_time, image_url, club_name, user_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [title, description, category, location, event_date, event_time, image_url, club_name, req.userId]
    )

    return res.status(201).json({ event: result.rows[0] })
  } catch (err) {
    console.error(err)
    return res.status(500).json({ error: 'Internal server error' })
  }
})

// Get all event cards (not deleted, optionally filter hidden for current user)
router.get('/', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const result = await db.query(
      `SELECT e.*, u.email, u.first_name 
       FROM event_cards e 
       LEFT JOIN users u ON e.user_id = u.id
       WHERE e.is_deleted = false 
       AND (e.is_hidden = false OR e.user_id = $1)
       ORDER BY e.created_at DESC`,
      [req.userId]
    )

    return res.json({ events: result.rows })
  } catch (err) {
    console.error(err)
    return res.status(500).json({ error: 'Internal server error' })
  }
})

// Get a single event card by ID
router.get('/:id', authMiddleware, async (req: AuthRequest, res: Response) => {
  const { id } = req.params

  try {
    const result = await db.query(
      `SELECT e.*, u.email, u.first_name 
       FROM event_cards e 
       LEFT JOIN users u ON e.user_id = u.id
       WHERE e.id = $1 AND e.is_deleted = false`,
      [id]
    )

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Event card not found' })
    }

    return res.json({ event: result.rows[0] })
  } catch (err) {
    console.error(err)
    return res.status(500).json({ error: 'Internal server error' })
  }
})

// Update an event card
router.put('/:id', authMiddleware, async (req: AuthRequest, res: Response) => {
  const { id } = req.params
  const { title, description, category, location, event_date, event_time, image_url, club_name } = req.body

  try {
    // Check if the event card exists and belongs to the user
    const checkResult = await db.query(
      'SELECT * FROM event_cards WHERE id = $1 AND user_id = $2 AND is_deleted = false',
      [id, req.userId]
    )

    if (checkResult.rows.length === 0) {
      return res.status(404).json({ error: 'Event card not found or unauthorized' })
    }

    const result = await db.query(
      `UPDATE event_cards 
       SET title = $1, description = $2, category = $3, location = $4, 
           event_date = $5, event_time = $6, image_url = $7, club_name = $8, updated_at = now()
       WHERE id = $9 AND user_id = $10
       RETURNING *`,
      [title, description, category, location, event_date, event_time, image_url, club_name, id, req.userId]
    )

    return res.json({ event: result.rows[0] })
  } catch (err) {
    console.error(err)
    return res.status(500).json({ error: 'Internal server error' })
  }
})

// Delete an event card (soft delete)
router.delete('/:id', authMiddleware, async (req: AuthRequest, res: Response) => {
  const { id } = req.params

  try {
    const result = await db.query(
      `UPDATE event_cards 
       SET is_deleted = true, updated_at = now()
       WHERE id = $1 AND user_id = $2 AND is_deleted = false
       RETURNING *`,
      [id, req.userId]
    )

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Event card not found or unauthorized' })
    }

    return res.json({ message: 'Event card deleted successfully', event: result.rows[0] })
  } catch (err) {
    console.error(err)
    return res.status(500).json({ error: 'Internal server error' })
  }
})

// Hide an event card
router.patch('/:id/hide', authMiddleware, async (req: AuthRequest, res: Response) => {
  const { id } = req.params

  try {
    const result = await db.query(
      `UPDATE event_cards 
       SET is_hidden = true, updated_at = now()
       WHERE id = $1 AND user_id = $2 AND is_deleted = false
       RETURNING *`,
      [id, req.userId]
    )

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Event card not found or unauthorized' })
    }

    return res.json({ message: 'Event card hidden successfully', event: result.rows[0] })
  } catch (err) {
    console.error(err)
    return res.status(500).json({ error: 'Internal server error' })
  }
})

// Unhide an event card
router.patch('/:id/unhide', authMiddleware, async (req: AuthRequest, res: Response) => {
  const { id } = req.params

  try {
    const result = await db.query(
      `UPDATE event_cards 
       SET is_hidden = false, updated_at = now()
       WHERE id = $1 AND user_id = $2 AND is_deleted = false
       RETURNING *`,
      [id, req.userId]
    )

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Event not found or unauthorized' })
    }

    return res.json({ message: 'Event unhidden successfully', event: result.rows[0] })
  } catch (err) {
    console.error(err)
    return res.status(500).json({ error: 'Internal server error' })
  }
})

export default router
