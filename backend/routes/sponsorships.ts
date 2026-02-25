import { Router, Response } from 'express';
import db from '../db';
import { authenticate, AuthRequest } from '../middleware/auth';
import { upload } from '../middleware/upload';

const router = Router();
// Import the auth middlewares
//const { verifyToken } = require('../middleware/auth'); // Checks if logged in
//const { requireRole } = require('../middleware/authMiddleware'); // Checks the role

// GET all active sponsorships (Filtered by role)
// GET all active sponsorships (Filtered by role)
router.get(
  '/',
  authenticate, // Matches your team's security pattern
  async (req: AuthRequest, res: Response) => {
    try {
      const userRole = req.user?.role;
      const userId = req.user?.id; // ✅ Grab the user ID instead!

      let query = '';
      let values: any[] = [];
      
      if (userRole === 'community_admin') {
        // ✅ FIXED: Removed 'const' so the query actually saves!
        // ✅ UPGRADED: Supports Many-to-Many by grabbing all their clubs from the DB
        query = `
          SELECT * FROM sponsorship_opportunities 
          WHERE is_active = true 
          AND community_id IN (
            SELECT community_id FROM community_members WHERE user_id = $1
            UNION
            SELECT id FROM communities WHERE admin_id = $1
          )
          ORDER BY created_at DESC;
        `;
        values = [userId];
      } else {
        // Sponsors get to see ALL active sponsorships
        query = `
          SELECT * FROM sponsorship_opportunities 
          WHERE is_active = true 
          ORDER BY created_at DESC;
        `;
        values = [];
      }
      
      const result = await db.query(query, values);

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