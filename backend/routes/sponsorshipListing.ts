// src/routes/sponsorshipListing.ts
import { Router, Response } from 'express';
import db from '../db';
import { authenticate, AuthRequest } from '../middleware/auth';
import { upload } from '../middleware/upload';
import axios from 'axios';

const router = Router();

const AI_BACKEND_URL = process.env.NODE_BACKEND_URL || 'http://localhost:8000';

// Get all active sponsorship listings (public)
router.get('/', async (req, res: Response) => {
  try {
    const { category, location, min_budget, max_budget } = req.query;
    
    let query = `
      SELECT 
        sl.*,
        c.name as community_name,
        u.email as admin_email
      FROM sponsorship_listing sl
      JOIN communities c ON sl.community_id = c.id
      JOIN users u ON c.admin_id = u.id
      WHERE sl.is_active = true
    `;
    
    const params: any[] = [];
    let paramIndex = 1;
    
    if (category) {
      query += ` AND LOWER(sl.category) ILIKE $${paramIndex}`;
      params.push(`%${category}%`);
      paramIndex++;
    }
    
    if (location) {
      query += ` AND LOWER(sl.location) ILIKE $${paramIndex}`;
      params.push(`%${location}%`);
      paramIndex++;
    }
    
    if (min_budget) {
      query += ` AND sl.budget_required >= $${paramIndex}`;
      params.push(min_budget);
      paramIndex++;
    }
    
    if (max_budget) {
      query += ` AND sl.budget_required <= $${paramIndex}`;
      params.push(max_budget);
      paramIndex++;
    }
    
    query += ' ORDER BY sl.created_at DESC';
    
    const result = await db.query(query, params);
    
    return res.json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    console.error('Get listings error:', error);
    return res.status(500).json({ error: 'Failed to fetch listings' });
  }
});

// Get single listing by ID
router.get('/:id', async (req, res: Response) => {
  try {
    const { id } = req.params;
    
    const result = await db.query(`
      SELECT 
        sl.*,
        c.name as community_name,
        c.description as community_description,
        u.email as admin_email,
        u.full_name as admin_name
      FROM sponsorship_listing sl
      JOIN communities c ON sl.community_id = c.id
      JOIN users u ON c.admin_id = u.id
      WHERE sl.id = $1 AND sl.is_active = true
    `, [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Listing not found' });
    }
    
    return res.json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Get listing error:', error);
    return res.status(500).json({ error: 'Failed to fetch listing' });
  }
});

// Create new sponsorship listing (community admin only)
router.post('/', authenticate, upload.single('image'), async (req: AuthRequest, res: Response) => {
  try {
    const { title, description, category, location, budget_required, event_date, deadline } = req.body;
    const community_id = req.user?.community_id;
    
    if (!community_id) {
      return res.status(400).json({ error: 'Community ID required' });
    }
    
    if (!title) {
      return res.status(400).json({ error: 'Title is required' });
    }
    
    const image_url = req.file ? `/uploads/listings/${req.file.filename}` : null;
    
    // Insert into database
    const result = await db.query(`
      INSERT INTO sponsorship_listing 
      (community_id, title, description, category, location, budget_required, event_date, deadline, image_url, is_active)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, true)
      RETURNING *
    `, [
      community_id,
      title,
      description || null,
      category || null,
      location || null,
      budget_required || null,
      event_date || null,
      deadline || null,
      image_url
    ]);
    
    const newListing = result.rows[0];
    
    // Generate and store embedding using AI backend
    try {
      const embeddingText = `${title} ${description || ''} ${category || ''} ${location || ''}`.trim();
      
      await axios.post(`${AI_BACKEND_URL}/api/embed-listing`, {
        listing_id: newListing.id,
        text: embeddingText,
        api_key: process.env.INTERNAL_API_KEY
      }, {
        timeout: 10000 // 10 second timeout
      });
      
      console.log(`✅ Embedding generated for listing ${newListing.id}`);
    } catch (embeddingError) {
      console.error('⚠️ Failed to generate embedding:', embeddingError);
      // Don't fail the request - listing is still created
    }
    
    return res.status(201).json({
      success: true,
      data: newListing,
      message: 'Sponsorship listing created successfully'
    });
    
  } catch (error) {
    console.error('Create listing error:', error);
    return res.status(500).json({ error: 'Failed to create listing' });
  }
});

// Update sponsorship listing
router.put('/:id', authenticate, upload.single('image'), async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { title, description, category, location, budget_required, event_date, deadline, is_active } = req.body;
    const community_id = req.user?.community_id;
    
    // Check ownership
    const checkResult = await db.query(
      'SELECT community_id FROM sponsorship_listing WHERE id = $1',
      [id]
    );
    
    if (checkResult.rows.length === 0) {
      return res.status(404).json({ error: 'Listing not found' });
    }
    
    if (checkResult.rows[0].community_id !== community_id && !req.user?.isAdmin) {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    const image_url = req.file ? `/uploads/listings/${req.file.filename}` : undefined;
    
    const updates: string[] = [];
    const params: any[] = [];
    let paramIndex = 1;
    
    if (title !== undefined) {
      updates.push(`title = $${paramIndex}`);
      params.push(title);
      paramIndex++;
    }
    
    if (description !== undefined) {
      updates.push(`description = $${paramIndex}`);
      params.push(description);
      paramIndex++;
    }
    
    if (category !== undefined) {
      updates.push(`category = $${paramIndex}`);
      params.push(category);
      paramIndex++;
    }
    
    if (location !== undefined) {
      updates.push(`location = $${paramIndex}`);
      params.push(location);
      paramIndex++;
    }
    
    if (budget_required !== undefined) {
      updates.push(`budget_required = $${paramIndex}`);
      params.push(budget_required);
      paramIndex++;
    }
    
    if (event_date !== undefined) {
      updates.push(`event_date = $${paramIndex}`);
      params.push(event_date);
      paramIndex++;
    }
    
    if (deadline !== undefined) {
      updates.push(`deadline = $${paramIndex}`);
      params.push(deadline);
      paramIndex++;
    }
    
    if (image_url) {
      updates.push(`image_url = $${paramIndex}`);
      params.push(image_url);
      paramIndex++;
    }
    
    if (is_active !== undefined) {
      updates.push(`is_active = $${paramIndex}`);
      params.push(is_active);
      paramIndex++;
    }
    
    updates.push(`updated_at = CURRENT_TIMESTAMP`);
    params.push(id);
    
    const result = await db.query(
      `UPDATE sponsorship_listing SET ${updates.join(', ')} WHERE id = $${paramIndex} RETURNING *`,
      params
    );
    
    // Regenerate embedding if content changed
    if (title !== undefined || description !== undefined || category !== undefined || location !== undefined) {
      try {
        const updatedListing = result.rows[0];
        const embeddingText = `${updatedListing.title} ${updatedListing.description || ''} ${updatedListing.category || ''} ${updatedListing.location || ''}`.trim();
        
        await axios.post(`${AI_BACKEND_URL}/api/embed-listing`, {
          listing_id: updatedListing.id,
          text: embeddingText,
          api_key: process.env.INTERNAL_API_KEY
        }, {
          timeout: 10000
        });
        
        console.log(`✅ Embedding updated for listing ${updatedListing.id}`);
      } catch (embeddingError) {
        console.error('⚠️ Failed to update embedding:', embeddingError);
      }
    }
    
    return res.json({
      success: true,
      data: result.rows[0],
      message: 'Listing updated successfully'
    });
    
  } catch (error) {
    console.error('Update listing error:', error);
    return res.status(500).json({ error: 'Failed to update listing' });
  }
});

// Delete (deactivate) sponsorship listing
router.delete('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const community_id = req.user?.community_id;
    
    // Check ownership
    const checkResult = await db.query(
      'SELECT community_id FROM sponsorship_listing WHERE id = $1',
      [id]
    );
    
    if (checkResult.rows.length === 0) {
      return res.status(404).json({ error: 'Listing not found' });
    }
    
    if (checkResult.rows[0].community_id !== community_id && !req.user?.isAdmin) {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    // Soft delete (set is_active to false)
    await db.query(
      'UPDATE sponsorship_listing SET is_active = false WHERE id = $1',
      [id]
    );
    
    return res.json({
      success: true,
      message: 'Listing deactivated successfully'
    });
    
  } catch (error) {
    console.error('Delete listing error:', error);
    return res.status(500).json({ error: 'Failed to delete listing' });
  }
});

export default router;