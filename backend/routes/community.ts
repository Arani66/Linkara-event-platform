// src/routes/community.ts
import { Router, Response } from 'express';
import db from '../db';
import { authenticate, AuthRequest } from '../middleware/auth';
import { requireAdmin } from '../middleware/roleCheck';
import { upload } from '../middleware/upload';

const router = Router();

// Get all communities (public)
router.get('/', async (req, res: Response) => {
  try {
    const result = await db.query(`
      SELECT id, name, description, logo_url, member_count, created_at
      FROM communities ORDER BY created_at DESC
    `);
    return res.json({ success: true, data: result.rows });
  } catch (error) {
    console.error('Get communities error:', error);
    return res.status(500).json({ error: 'Failed to fetch communities' });
  }
});

// Get current user's community stats
router.get('/stats', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const community_id = req.user?.community_id;
    if (!community_id) return res.status(400).json({ error: 'Community ID required' });

    const memberResult = await db.query('SELECT member_count FROM communities WHERE id = $1', [community_id]);
    const postsResult  = await db.query('SELECT COUNT(*) as count FROM posts WHERE community_id = $1', [community_id]);
    const eventsResult = await db.query('SELECT COUNT(*) as count FROM events WHERE community_id = $1', [community_id]);

    return res.json({
      success: true,
      data: {
        member_count: memberResult.rows[0]?.member_count || 0,
        posts_count:  parseInt(postsResult.rows[0]?.count)  || 0,
        events_count: parseInt(eventsResult.rows[0]?.count) || 0,
      }
    });
  } catch (error) {
    console.error('Get stats error:', error);
    return res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

// Get current user's community members
router.get('/members', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const community_id = req.user?.community_id;
    if (!community_id) return res.status(400).json({ error: 'Community ID required' });

    const result = await db.query(`
      SELECT u.id, u.full_name, u.email, jr.updated_at as joined_at
      FROM users u
      JOIN join_requests jr ON u.id = jr.user_id
      WHERE jr.community_id = $1
        AND jr.status = 'approved'
        AND u.role != 'community_admin'
      ORDER BY jr.updated_at DESC
    `, [community_id]);

    return res.json({ success: true, data: result.rows });
  } catch (error) {
    console.error('Get members error:', error);
    return res.status(500).json({ error: 'Failed to fetch members' });
  }
});

// Remove a member from community
router.delete('/members/:userId', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const community_id = req.user?.community_id;
    const { userId } = req.params;

    if (!community_id) return res.status(400).json({ error: 'Community ID required' });

    // Check the member exists
    const checkResult = await db.query(
      `SELECT id FROM join_requests WHERE user_id = $1 AND community_id = $2 AND status = 'approved'`,
      [userId, community_id]
    );

    if (checkResult.rows.length === 0) {
      return res.status(404).json({ error: 'Member not found in this community' });
    }

    // Mark as rejected in join_requests
    await db.query(
      `UPDATE join_requests SET status = 'rejected' WHERE user_id = $1 AND community_id = $2`,
      [userId, community_id]
    );

    // Decrement member count
    await db.query(
      `UPDATE communities SET member_count = GREATEST(member_count - 1, 0) WHERE id = $1`,
      [community_id]
    );

    return res.json({ success: true, message: 'Member removed successfully' });
  } catch (error) {
    console.error('Remove member error:', error);
    return res.status(500).json({ error: 'Failed to remove member' });
  }
});

// Get current user's community feed
router.get('/feed', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const community_id = req.user?.community_id;
    if (!community_id) return res.status(400).json({ error: 'Community ID required' });

    const { search } = req.query;
    const searchString = typeof search === 'string' ? search : undefined;

    const isMember = req.user?.community_id === community_id;
    const isAdmin  = req.user?.isAdmin;
    if (!isMember && !isAdmin) {
      return res.status(403).json({ error: 'You must be a member to view this community feed' });
    }

    let eventsQuery = `SELECT id, title, description, image_url, is_public, created_at FROM events WHERE community_id = $1`;
    let postsQuery  = `SELECT id, caption, description, image_url, created_at FROM posts WHERE community_id = $1`;
    const params: any[] = [community_id];

    if (searchString) {
      eventsQuery += ` AND title ILIKE $2`;
      postsQuery  += ` AND caption ILIKE $2`;
      params.push(`%${searchString}%`);
    }

    const eventsResult = await db.query(eventsQuery + ' ORDER BY created_at DESC', params);
    const postsResult  = await db.query(postsQuery  + ' ORDER BY created_at DESC', params);

    return res.json({ success: true, data: { events: eventsResult.rows, posts: postsResult.rows } });
  } catch (error) {
    console.error('Get feed error:', error);
    return res.status(500).json({ error: 'Failed to fetch community feed' });
  }
});

// Get specific community stats
router.get('/:id/stats', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const community_id = parseInt(req.params.id);
    const memberResult = await db.query('SELECT member_count FROM communities WHERE id = $1', [community_id]);
    const postsResult  = await db.query('SELECT COUNT(*) as count FROM posts WHERE community_id = $1', [community_id]);
    const eventsResult = await db.query('SELECT COUNT(*) as count FROM events WHERE community_id = $1', [community_id]);

    return res.json({
      success: true,
      data: {
        member_count: memberResult.rows[0]?.member_count || 0,
        posts_count:  parseInt(postsResult.rows[0]?.count)  || 0,
        events_count: parseInt(eventsResult.rows[0]?.count) || 0,
      }
    });
  } catch (error) {
    console.error('Get stats error:', error);
    return res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

// Get specific community members
router.get('/:id/members', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const community_id = parseInt(req.params.id);

    const result = await db.query(`
      SELECT u.id, u.full_name, u.email, jr.updated_at as joined_at
      FROM users u
      JOIN join_requests jr ON u.id = jr.user_id
      WHERE jr.community_id = $1
        AND jr.status = 'approved'
        AND u.role != 'community_admin'
      ORDER BY jr.updated_at DESC
    `, [community_id]);

    return res.json({ success: true, data: result.rows });
  } catch (error) {
    console.error('Get members error:', error);
    return res.status(500).json({ error: 'Failed to fetch members' });
  }
});

// Get specific community feed
router.get('/:id/feed', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const community_id = parseInt(req.params.id);
    const { search } = req.query;
    const searchString = typeof search === 'string' ? search : undefined;

    const isMember = req.user?.community_id === community_id;
    const isAdmin  = req.user?.isAdmin;
    if (!isMember && !isAdmin) return res.status(403).json({ error: 'Access denied' });

    let eventsQuery = `SELECT id, title, description, image_url, is_public, created_at FROM events WHERE community_id = $1`;
    let postsQuery  = `SELECT id, caption, description, image_url, created_at FROM posts WHERE community_id = $1`;
    const params: any[] = [community_id];

    if (searchString) {
      eventsQuery += ` AND title ILIKE $2`;
      postsQuery  += ` AND caption ILIKE $2`;
      params.push(`%${searchString}%`);
    }

    const eventsResult = await db.query(eventsQuery + ' ORDER BY created_at DESC', params);
    const postsResult  = await db.query(postsQuery  + ' ORDER BY created_at DESC', params);

    return res.json({ success: true, data: { events: eventsResult.rows, posts: postsResult.rows } });
  } catch (error) {
    console.error('Get feed error:', error);
    return res.status(500).json({ error: 'Failed to fetch community feed' });
  }
});

// Get single community
router.get('/:id', async (req, res: Response) => {
  try {
    const { id } = req.params;
    const result = await db.query(`
      SELECT c.*, u.full_name as admin_name, u.email as admin_email 
      FROM communities c 
      LEFT JOIN users u ON c.admin_id = u.id 
      WHERE c.id = $1
    `, [id]);

    if (result.rows.length === 0) return res.status(404).json({ error: 'Community not found' });
    return res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error('Get community error:', error);
    return res.status(500).json({ error: 'Failed to fetch community' });
  }
});

// Create community (admin only)
router.post('/', authenticate, requireAdmin, upload.single('logo'), async (req: AuthRequest, res: Response) => {
  try {
    const { name, description, admin_id } = req.body;
    if (!name || !admin_id) return res.status(400).json({ error: 'Name and admin_id are required' });

    const logo_url = req.file ? `/uploads/logos/${req.file.filename}` : null;

    const result = await db.query(`
      INSERT INTO communities (name, description, logo_url, admin_id, member_count) 
      VALUES ($1, $2, $3, $4, 0) RETURNING *
    `, [name, description || null, logo_url, admin_id]);

    return res.status(201).json({ success: true, data: result.rows[0], message: 'Community created successfully' });
  } catch (error: any) {
    if (error.code === '23505') return res.status(409).json({ error: 'Community name already exists' });
    console.error('Create community error:', error);
    return res.status(500).json({ error: 'Failed to create community' });
  }
});

// Update community
router.put('/:id', authenticate, upload.single('logo'), async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { name, description } = req.body;

    const checkResult = await db.query('SELECT admin_id FROM communities WHERE id = $1', [id]);
    if (checkResult.rows.length === 0) return res.status(404).json({ error: 'Community not found' });

    const isOwner         = checkResult.rows[0].admin_id === req.user?.id;
    const isPlatformAdmin = req.user?.isAdmin;
    if (!isOwner && !isPlatformAdmin) return res.status(403).json({ error: 'Access denied' });

    const logo_url = req.file ? `/uploads/logos/${req.file.filename}` : undefined;
    const updates: string[] = [];
    const params: any[] = [];
    let paramIndex = 1;

    if (name)                    { updates.push(`name = $${paramIndex}`);        params.push(name);        paramIndex++; }
    if (description !== undefined) { updates.push(`description = $${paramIndex}`); params.push(description); paramIndex++; }
    if (logo_url)                { updates.push(`logo_url = $${paramIndex}`);    params.push(logo_url);    paramIndex++; }
    updates.push(`updated_at = CURRENT_TIMESTAMP`);
    params.push(id);

    const result = await db.query(
      `UPDATE communities SET ${updates.join(', ')} WHERE id = $${paramIndex} RETURNING *`, params
    );
    return res.json({ success: true, data: result.rows[0], message: 'Community updated successfully' });
  } catch (error) {
    console.error('Update community error:', error);
    return res.status(500).json({ error: 'Failed to update community' });
  }
});

// Delete community (admin only)
router.delete('/:id', authenticate, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const result = await db.query('DELETE FROM communities WHERE id = $1 RETURNING id', [id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Community not found' });
    return res.json({ success: true, message: 'Community deleted successfully' });
  } catch (error) {
    console.error('Delete community error:', error);
    return res.status(500).json({ error: 'Failed to delete community' });
  }
});

export default router;