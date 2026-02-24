// src/routes/sponsor.ts
import { Router, Response } from 'express';
import db from '../db';
import { authenticate, AuthRequest } from '../middleware/auth';
import { requireRole, requireApproval } from '../middleware/roleCheck';

const router = Router();

// Get all sponsors (for community admin to select)
router.get('/', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const result = await db.query(`
      SELECT s.id, s.user_id, s.company_name, s.tier, s.preferred_categories, s.min_budget, s.max_budget,
             u.email, u.full_name
      FROM sponsors s
      JOIN users u ON s.user_id = u.id
      WHERE u.is_approved = true AND u.role = 'sponsor'
      ORDER BY s.total_sponsored_amount DESC, s.company_name ASC
    `);

    return res.json({
      success: true,
      data: result.rows,
    });
  } catch (error) {
    console.error('Get sponsors error:', error);
    return res.status(500).json({ error: 'Failed to fetch sponsors' });
  }
});

// Get sponsor by ID
router.get('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const result = await db.query(`
      SELECT s.*, u.email, u.full_name
      FROM sponsors s
      JOIN users u ON s.user_id = u.id
      WHERE s.id = $1
    `, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Sponsor not found' });
    }

    return res.json({
      success: true,
      data: result.rows[0],
    });
  } catch (error) {
    console.error('Get sponsor error:', error);
    return res.status(500).json({ error: 'Failed to fetch sponsor' });
  }
});

// Get own sponsor profile
router.get('/profile', authenticate, requireRole('sponsor'), requireApproval, async (req: AuthRequest, res: Response) => {
  try {
    const user_id = req.user?.id;

    const result = await db.query(`
      SELECT s.*, u.email, u.full_name
      FROM sponsors s
      JOIN users u ON s.user_id = u.id
      WHERE s.user_id = $1
    `, [user_id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Sponsor profile not found' });
    }

    return res.json({
      success: true,
      data: result.rows[0],
    });
  } catch (error) {
    console.error('Get profile error:', error);
    return res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

// Create sponsor profile
router.post('/profile', authenticate, requireRole('sponsor'), requireApproval, async (req: AuthRequest, res: Response) => {
  try {
    const user_id = req.user?.id;
    const { company_name, preferred_categories, min_budget, max_budget } = req.body;

    // Check if profile already exists
    const existingCheck = await db.query(
      'SELECT id FROM sponsors WHERE user_id = $1',
      [user_id]
    );

    if (existingCheck.rows.length > 0) {
      return res.status(400).json({ error: 'Sponsor profile already exists' });
    }

    const result = await db.query(
      `INSERT INTO sponsors 
       (user_id, company_name, preferred_categories, min_budget, max_budget, tier)
       VALUES ($1, $2, $3, $4, $5, 'basic')
       RETURNING *`,
      [
        user_id,
        company_name || null,
        preferred_categories ? JSON.stringify(preferred_categories) : null,
        min_budget || null,
        max_budget || null,
      ]
    );

    return res.status(201).json({
      success: true,
      data: result.rows[0],
      message: 'Sponsor profile created successfully',
    });
  } catch (error) {
    console.error('Create profile error:', error);
    return res.status(500).json({ error: 'Failed to create profile' });
  }
});

// Update sponsor profile
router.put('/profile', authenticate, requireRole('sponsor'), requireApproval, async (req: AuthRequest, res: Response) => {
  try {
    const user_id = req.user?.id;
    const { company_name, preferred_categories, min_budget, max_budget } = req.body;

    const updates: string[] = [];
    const params: any[] = [];
    let paramIndex = 1;

    if (company_name !== undefined) {
      updates.push(`company_name = $${paramIndex}`);
      params.push(company_name);
      paramIndex++;
    }

    if (preferred_categories !== undefined) {
      updates.push(`preferred_categories = $${paramIndex}`);
      params.push(JSON.stringify(preferred_categories));
      paramIndex++;
    }

    if (min_budget !== undefined) {
      updates.push(`min_budget = $${paramIndex}`);
      params.push(min_budget);
      paramIndex++;
    }

    if (max_budget !== undefined) {
      updates.push(`max_budget = $${paramIndex}`);
      params.push(max_budget);
      paramIndex++;
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    updates.push(`updated_at = CURRENT_TIMESTAMP`);
    params.push(user_id);

    const result = await db.query(
      `UPDATE sponsors SET ${updates.join(', ')} WHERE user_id = $${paramIndex} RETURNING *`,
      params
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Sponsor profile not found' });
    }

    return res.json({
      success: true,
      data: result.rows[0],
      message: 'Profile updated successfully',
    });
  } catch (error) {
    console.error('Update profile error:', error);
    return res.status(500).json({ error: 'Failed to update profile' });
  }
});

export default router;