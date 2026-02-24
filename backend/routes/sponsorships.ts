import { Router, Response } from 'express';
import db from '../db';
import { authenticate, AuthRequest } from '../middleware/auth';
import { upload } from '../middleware/upload';

const router = Router();
// Import the auth middlewares
//const { verifyToken } = require('../middleware/auth'); // Checks if logged in
//const { requireRole } = require('../middleware/authMiddleware'); // Checks the role

// GET all active sponsorships (Open to any logged-in user to view)
router.get(
  '/',
  authenticate, // Matches your team's security pattern
  async (req: AuthRequest, res: Response) => {
    try {
      // Get all active sponsorships, newest first
      const query = `
        SELECT * FROM sponsorship_opportunities 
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

// ==========================================
// 2. POST: Catch the form data and save it! (NEW CODE)
// ==========================================
router.post(
  '/',
  authenticate, // Keeping it bypassed so you can test without logging in

  async (req: AuthRequest, res: Response) => {
    try {
      // 1. Get community_id from the securely logged-in user, NOT the frontend
      // const community_id = req.user?.community_id || 1;
      const community_id = req.user?.community_id 
    
      // 2. Destructure everything coming from your React form
        const {
            title, description, category, location, budget_required,
            event_date, event_time, contact_email, 
            event_reach, visibility, pdf_url, image_url
        } = req.body;

      if (!community_id) {
         return res.status(400).json({ error: 'Missing community ID.' });
      }

      // Safely extract the file paths! We tell TypeScript what the files object looks like to avoid red squiggles
      const files = req.files as { [fieldname: string]: Express.Multer.File[] } | undefined;

      // 2. Write the SQL to insert it into your local sandbox
      const query = `
            INSERT INTO public.sponsorship_opportunities 
            (community_id, title, description, category, location, budget_required, 
             event_date, event_time, contact_email, event_reach, 
             pdf_url, image_url, visibility, is_active) 
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, true) 
            RETURNING *;
      `;
      
      // 3. Hand the variables to PostgreSQL securely
      const values = [community_id, title, description, category, location, budget_required,
            event_date, event_time, contact_email, event_reach,
            pdf_url, image_url, visibility];
      const result = await db.query(query, values);

      // 4. Tell the frontend it was a success!
      return res.status(201).json({ 
        success: true, 
        message: 'Event successfully created!',
        data: result.rows[0] 
      });

    } catch (error) {
      console.error('Error creating event:', error);
      return res.status(500).json({ error: 'Failed to create sponsorship event' });
    }
  }
);


export default router;