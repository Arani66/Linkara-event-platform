import { Router, Response } from 'express';
import db from '../db';
import { authenticate, AuthRequest } from '../middleware/auth';
import { upload } from '../middleware/upload';
import axios from 'axios';

const router = Router();

// GET all active sponsorships (Filtered by role)
router.get(
  '/',
  authenticate,
  async (req: AuthRequest, res: Response) => {
    try {
      const userRole = req.user?.role;
      const userId = req.user?.id;
      // ✅ ADDED: Check if they are a system/platform admin!
      const isPlatformAdmin = req.user?.isAdmin || userRole === 'platform_admin'; 

      //console.log(`🔍 DEBUG: User ${userId} with role ${userRole} fetching sponsorships`);

      let query = '';
      let values: any[] = [];
      
      // ✅ IF SPONSOR OR PLATFORM ADMIN: Show everything!
      if (userRole === 'sponsor' || isPlatformAdmin) {
        query = `
          SELECT so.*, c.name as community_name
          FROM sponsorship_opportunities so
          LEFT JOIN communities c ON so.community_id = c.id
          WHERE so.is_active = true 
          ORDER BY so.created_at DESC;
        `;
        values = [];
      } 
      // ✅ IF COMMUNITY ADMIN: Only show their specific club's sponsorships
      else if (userRole === 'community_admin') {
        query = `
          SELECT so.*, c.name as community_name
          FROM sponsorship_opportunities so
          LEFT JOIN communities c ON so.community_id = c.id
          WHERE so.is_active = true 
          AND so.community_id IN (
            SELECT id FROM communities WHERE admin_id = $1
          )
          ORDER BY so.created_at DESC;
        `;
        values = [userId];
      } else {
        return res.json({ success: true, data: [] });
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

// ============================================================
// GET single sponsorship opportunity by ID
// ============================================================
router.get(
  '/:id',
  authenticate,
  async (req: AuthRequest, res: Response) => {
    try {
      const { id } = req.params;
      const result = await db.query(
        `SELECT so.*, c.name as community_name, c.description as community_description
         FROM sponsorship_opportunities so
         JOIN communities c ON so.community_id = c.id
         WHERE so.id = $1 AND so.is_active = true`,
        [id]
      );
      if (result.rows.length === 0) {
        return res.status(404).json({ error: 'Sponsorship opportunity not found' });
      }
      return res.json({ success: true, data: result.rows[0] });
    } catch (error) {
      console.error('Get sponsorship error:', error);
      return res.status(500).json({ error: 'Failed to fetch sponsorship opportunity' });
    }
  }
);

// ============================================================
// POST create new sponsorship opportunity
// ============================================================
router.post(
  '/',
  authenticate,
  upload.fields([
    { name: 'image', maxCount: 1 },
    { name: 'pdf', maxCount: 1 }
  ]),
  async (req: AuthRequest, res: Response) => {
    try {
      const userId = req.user?.id;
      
      if (!userId) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      // ✅ FIXED: Find which community this admin manages
      const communityResult = await db.query(
        'SELECT id FROM communities WHERE admin_id = $1 LIMIT 1',
        [userId]
      );

      if (communityResult.rows.length === 0) {
        return res.status(403).json({ 
          error: 'You must be a community admin to create sponsorship opportunities' 
        });
      }

      const community_id = communityResult.rows[0].id;
      //console.log(`✅ User ${userId} creating sponsorship for community ${community_id}`);

      const {
        title, description, category, location, budget_required,
        event_date, event_time, contact_email,
        event_reach, visibility
      } = req.body;

      // Get file paths
      const files = req.files as { [fieldname: string]: Express.Multer.File[] };
      const image_url = files?.image?.[0] ? `/uploads/${files.image[0].filename}` : null;
      const pdf_url = files?.pdf?.[0] ? `/uploads/${files.pdf[0].filename}` : null;

      //console.log('📸 Uploaded image:', image_url);
      //console.log('📄 Uploaded PDF:', pdf_url);

      if (!title) {
        return res.status(400).json({ error: 'Title is required' });
      }

      const query = `
        INSERT INTO sponsorship_opportunities 
        (community_id, title, description, category, location, budget_required, 
         event_date, event_time, contact_email, event_reach, 
         pdf_url, image_url, visibility, is_active) 
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, true) 
        RETURNING *;
      `;

      const values = [
        community_id, title, description, category, location, budget_required,
        event_date || null, event_time || null, contact_email,
        event_reach, pdf_url, image_url, visibility || 'Public'
      ];

      const result = await db.query(query, values);
      const newOpportunity = result.rows[0];

      //console.log('✅ Sponsorship opportunity created:', newOpportunity.id);

      // Generate embedding
      try {
        const embeddingText = `${title} ${description || ''} ${category || ''} ${location || ''}`.trim();

        await axios.post('http://localhost:8000/api/embed-listing', {
          listing_id: newOpportunity.id,
          text: embeddingText,
          api_key: process.env.INTERNAL_API_KEY,
        }, { timeout: 10000 });

        console.log(`✅ Embedding generated for opportunity ${newOpportunity.id}`);
      } catch (embeddingError) {
        console.error('⚠️ Failed to generate embedding:', embeddingError);
      }

      return res.status(201).json({
        success: true,
        message: 'Event successfully created!',
        data: newOpportunity,
      });

    } catch (error) {
      console.error('Error creating sponsorship opportunity:', error);
      return res.status(500).json({ error: 'Failed to create sponsorship event' });
    }
  }
);

// ============================================================
// PUT update sponsorship opportunity
// ============================================================
router.put(
  '/:id',
  authenticate,
  upload.fields([
    { name: 'image', maxCount: 1 },
    { name: 'pdf', maxCount: 1 }
  ]),
  async (req: AuthRequest, res: Response) => {
    try {
      const { id } = req.params;
      const userId = req.user?.id;

      // ✅ FIXED: Check if user is admin of the community that owns this opportunity
      const checkResult = await db.query(`
        SELECT so.community_id, c.admin_id 
        FROM sponsorship_opportunities so
        JOIN communities c ON so.community_id = c.id
        WHERE so.id = $1
      `, [id]);

      if (checkResult.rows.length === 0) {
        return res.status(404).json({ error: 'Sponsorship opportunity not found' });
      }

      const isOwner = checkResult.rows[0].admin_id === userId;
      const isPlatformAdmin = req.user?.isAdmin;

      if (!isOwner && !isPlatformAdmin) {
        console.log(`❌ Access denied: User ${userId} tried to edit opportunity ${id}`);
        return res.status(403).json({ error: 'Access denied' });
      }

      const {
        title, description, category, location, budget_required,
        event_date, event_time, contact_email, event_reach,
        visibility, is_active, pdf_url, image_url
      } = req.body;

      const files = req.files as { [fieldname: string]: Express.Multer.File[] };
      const uploaded_image_url = files?.image?.[0] ? `/uploads/${files.image[0].filename}` : undefined;
      const uploaded_pdf_url = files?.pdf?.[0] ? `/uploads/${files.pdf[0].filename}` : undefined;

      const updates: string[] = [];
      const params: any[] = [];
      let paramIndex = 1;

      if (title !== undefined)           { updates.push(`title = $${paramIndex}`);           params.push(title);              paramIndex++; }
      if (description !== undefined)     { updates.push(`description = $${paramIndex}`);     params.push(description);        paramIndex++; }
      if (category !== undefined)        { updates.push(`category = $${paramIndex}`);        params.push(category);           paramIndex++; }
      if (location !== undefined)        { updates.push(`location = $${paramIndex}`);        params.push(location);           paramIndex++; }
      if (budget_required !== undefined) { updates.push(`budget_required = $${paramIndex}`); params.push(budget_required);    paramIndex++; }
      if (event_date !== undefined)      { updates.push(`event_date = $${paramIndex}`);      params.push(event_date || null); paramIndex++; }
      if (event_time !== undefined)      { updates.push(`event_time = $${paramIndex}`);      params.push(event_time || null); paramIndex++; }
      if (contact_email !== undefined)   { updates.push(`contact_email = $${paramIndex}`);   params.push(contact_email);      paramIndex++; }
      if (event_reach !== undefined)     { updates.push(`event_reach = $${paramIndex}`);     params.push(event_reach);        paramIndex++; }
      if (visibility !== undefined)      { updates.push(`visibility = $${paramIndex}`);      params.push(visibility);         paramIndex++; }
      if (is_active !== undefined)       { updates.push(`is_active = $${paramIndex}`);       params.push(is_active);          paramIndex++; }
      if (uploaded_image_url !== undefined) { updates.push(`image_url = $${paramIndex}`); params.push(uploaded_image_url); paramIndex++; }
      if (uploaded_pdf_url !== undefined)   { updates.push(`pdf_url = $${paramIndex}`);   params.push(uploaded_pdf_url);   paramIndex++; }

      updates.push(`updated_at = CURRENT_TIMESTAMP`);
      params.push(id);

      const result = await db.query(
        `UPDATE sponsorship_opportunities SET ${updates.join(', ')} WHERE id = $${paramIndex} RETURNING *`,
        params
      );

      //console.log('✅ Sponsorship opportunity updated:', result.rows[0].id);

      // ✅ Regenerate embedding if content fields changed
      if (title !== undefined || description !== undefined || category !== undefined || location !== undefined) {
        try {
          const updated = result.rows[0];
          const embeddingText = `${updated.title} ${updated.description || ''} ${updated.category || ''} ${updated.location || ''}`.trim();

          await axios.post('http://localhost:8000/api/embed-listing', {
            listing_id: updated.id,
            text: embeddingText,
            api_key: process.env.INTERNAL_API_KEY || 'your-internal-api-key',
          }, { timeout: 10000 });

          console.log(`✅ Embedding updated for opportunity ${updated.id}`);
        } catch (embeddingError) {
          console.error('⚠️ Failed to update embedding:', embeddingError);
        }
      }

      return res.json({
        success: true,
        data: result.rows[0],
        message: 'Sponsorship opportunity updated successfully',
      });

    } catch (error) {
      console.error('Update sponsorship error:', error);
      return res.status(500).json({ error: 'Failed to update sponsorship opportunity' });
    }
  }
);

// ============================================================
// DELETE (soft delete) sponsorship opportunity
// ============================================================
router.delete(
  '/:id',
  authenticate,
  async (req: AuthRequest, res: Response) => {
    try {
      const { id } = req.params;
      const userId = req.user?.id;

      // ✅ FIXED: Same ownership check
      const checkResult = await db.query(`
        SELECT so.community_id, c.admin_id 
        FROM sponsorship_opportunities so
        JOIN communities c ON so.community_id = c.id
        WHERE so.id = $1
      `, [id]);

      if (checkResult.rows.length === 0) {
        return res.status(404).json({ error: 'Sponsorship opportunity not found' });
      }

      const isOwner = checkResult.rows[0].admin_id === userId;
      const isPlatformAdmin = req.user?.isAdmin;

      if (!isOwner && !isPlatformAdmin) {
        return res.status(403).json({ error: 'Access denied' });
      }

      await db.query(
        'UPDATE sponsorship_opportunities SET is_active = false WHERE id = $1',
        [id]
      );

      return res.json({ success: true, message: 'Sponsorship opportunity deactivated successfully' });

    } catch (error) {
      console.error('Delete sponsorship error:', error);
      return res.status(500).json({ error: 'Failed to delete sponsorship opportunity' });
    }
  }
);

export default router;