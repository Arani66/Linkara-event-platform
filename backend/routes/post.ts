// src/routes/post.ts
import { Router, Response } from 'express';
import db from '../db';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();

// NOTE: Create, Update, Delete are handled by your teammate
// These routes are for DISPLAY only

// Get all posts (filtered)
router.get('/', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { community_id, event_id, search } = req.query;

    let query = `
      SELECT p.*, 
             e.id as event_id, 
             e.title as event_name, 
             e.event_date, 
             e.is_public as is_event_public,
             c.name as community_name
      FROM posts p
      LEFT JOIN events e ON p.event_id = e.id
      LEFT JOIN communities c ON p.community_id = c.id
      WHERE 1=1
    `;
    const params: any[] = [];
    let paramIndex = 1;

    // Filter by community
    if (community_id) {
      query += ` AND p.community_id = $${paramIndex}`;
      params.push(community_id);
      paramIndex++;
    } else if (req.user?.community_id) {
      // Default to user's community
      query += ` AND p.community_id = $${paramIndex}`;
      params.push(req.user.community_id);
      paramIndex++;
    }

    // Filter by event
    if (event_id) {
      query += ` AND p.event_id = $${paramIndex}`;
      params.push(event_id);
      paramIndex++;
    }

    // Search filter
    if (search) {
      query += ` AND p.caption ILIKE $${paramIndex}`;
      params.push(`%${search}%`);
      paramIndex++;
    }

    query += ' ORDER BY p.created_at DESC';

    const result = await db.query(query, params);

    return res.json({
      success: true,
      data: result.rows,
    });
  } catch (error) {
    console.error('Get posts error:', error);
    return res.status(500).json({ error: 'Failed to fetch posts' });
  }
});

// Get single post
router.get('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const result = await db.query(`
      SELECT p.*,
             e.id as event_id,
             e.title as event_name,
             e.event_date,
             e.is_public as is_event_public,
             c.name as community_name
      FROM posts p
      LEFT JOIN events e ON p.event_id = e.id
      LEFT JOIN communities c ON p.community_id = c.id
      WHERE p.id = $1
    `, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Post not found' });
    }

    const post = result.rows[0];

    // Check if user has access to this post's community
    const isMember = req.user?.community_id === post.community_id;
    const isAdmin = req.user?.isAdmin;

    if (!isMember && !isAdmin) {
      return res.status(403).json({ error: 'Access denied' });
    }

    return res.json({
      success: true,
      data: post,
    });
  } catch (error) {
    console.error('Get post error:', error);
    return res.status(500).json({ error: 'Failed to fetch post' });
  }
});

// Additional routes (Create, Update, Delete) will be handled by your teammate

export default router;