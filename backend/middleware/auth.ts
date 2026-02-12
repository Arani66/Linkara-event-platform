// src/middleware/auth.ts
import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import db from '../db';

const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret_change_me';

export interface AuthRequest extends Request {
  user?: {
    id: number;
    email: string;
    role: 'volunteer' | 'sponsor' | 'community_admin' | 'platform_admin';
    is_approved: boolean;
    community_id?: number;
    isAdmin?: boolean;
  };
}

export const authenticate = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const token = authHeader.substring(7);
    const decoded = jwt.verify(token, JWT_SECRET) as { userId: number; email: string };

    // ✅ FIX: Fetch user with community_id in one query
    const result = await db.query(
      `SELECT id, email, role, is_approved, is_admin, community_id FROM users WHERE id = $1`,
      [decoded.userId]
    );

    const user = result.rows[0];
    if (!user) {
      return res.status(401).json({ error: 'User not found' });
    }

    // ✅ FIX: Just use community_id directly from user object
    req.user = {
      id: user.id,
      email: user.email,
      role: user.role,
      is_approved: user.is_approved,
      community_id: user.community_id, // ✅ Already in database!
      isAdmin: user.is_admin || false,
    };

    next();
  } catch (error) {
    console.error('Auth error:', error);
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
};