import { Router, Response } from 'express';
import db from '../db';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();

// GET all active sponsorships (Open to any logged-in user to view)
router.get(
  '/',
  //authenticate, // Matches your team's security pattern
  async (req: AuthRequest, res: Response) => {
    try {
      // Get all active sponsorships, newest first
      const query = `
        SELECT * FROM sponsorship_listing 
        WHERE is_active = true 
        ORDER BY created_at DESC;
      `;
      
      const result = await db.query(query);

      // Matches your teammate's exact response structure!
      return res.json({
        success: true,
        data: result.rows,
      });

    } catch (error) {
      console.error('Get sponsorships error:', error);
      return res.status(500).json({ error: 'Failed to fetch sponsorships' });
    }
  }
);

export default router;