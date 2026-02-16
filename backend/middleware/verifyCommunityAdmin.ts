import { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'
import db from '../db'

const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret_change_me'

// Extend Express Request to carry communityId and userId
declare global {
  namespace Express {
    interface Request {
      userId?: number
      communityId?: number
    }
  }
}

export async function verifyCommunityAdmin(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization
  if (!authHeader) {
    return res.status(401).json({ error: 'No token provided' })
  }

  const token = authHeader.split(' ')[1]
  if (!token) {
    return res.status(401).json({ error: 'No token provided' })
  }

  try {
    // 1. Verify JWT and extract userId
    const decoded = jwt.verify(token, JWT_SECRET) as { userId: number; email: string }

    // 2. Confirm user exists and has community_admin role
    const userResult = await db.query(
      'SELECT id, role FROM users WHERE id = $1',
      [decoded.userId]
    )
    const user = userResult.rows[0]

    if (!user) {
      return res.status(401).json({ error: 'User not found' })
    }

    if (user.role !== 'community_admin') {
      return res.status(403).json({ error: 'Community admin access required' })
    }

    // 3. Resolve their community_id from the communities table
    const communityResult = await db.query(
      'SELECT id FROM communities WHERE user_id = $1',
      [decoded.userId]
    )
    const community = communityResult.rows[0]

    if (!community) {
      return res.status(403).json({ error: 'Community not found. Your account may not be fully set up.' })
    }

    // 4. Attach to request for downstream routes
    req.userId = decoded.userId
    req.communityId = community.id

    next()
  } catch (err) {
    console.error(err)
    return res.status(401).json({ error: 'Invalid token' })
  }
}