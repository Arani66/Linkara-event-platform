// src/routes/event.ts
import { Router, Response } from 'express';
import db from '../db';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();

// Get all events (filtered)
router.get('/', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { is_public, status, search } = req.query;
    const user_community_id = req.user?.community_id;

    let query = 'SELECT * FROM events WHERE 1=1';
    const params: any[] = [];
    let paramIndex = 1;

    // Filter by community for community admins/members
    if (req.user?.role === 'community_admin' || req.user?.role === 'volunteer') {
      if (user_community_id) {
        query += ` AND community_id = $${paramIndex}`;
        params.push(user_community_id);
        paramIndex++;
      }
    }

    // Public filter
    if (is_public !== undefined) {
      query += ` AND is_public = $${paramIndex}`;
      params.push(is_public === 'true');
      paramIndex++;
    }

    // Status filter
    if (status && status !== 'all') {
      query += ` AND status = $${paramIndex}`;
      params.push(status);
      paramIndex++;
    }

    // Search filter
    if (search) {
      query += ` AND title ILIKE $${paramIndex}`;
      params.push(`%${search}%`);
      paramIndex++;
    }

    query += ' ORDER BY event_date DESC, created_at DESC';

    const result = await db.query(query, params);

    return res.json({
      success: true,
      data: result.rows,
    });
  } catch (error) {
    console.error('Get events error:', error);
    return res.status(500).json({ error: 'Failed to fetch events' });
  }
});

// Get public events (for volunteers/non-members)
router.get('/public', async (req, res: Response) => {
  try {
    const { search } = req.query;

    let query = `
      SELECT e.*, c.name as community_name
      FROM events e
      LEFT JOIN communities c ON e.community_id = c.id
      WHERE e.is_public = true AND e.status IN ('upcoming', 'today')
    `;
    const params: any[] = [];
    let paramIndex = 1;

    if (search) {
      query += ` AND e.title ILIKE $${paramIndex}`;
      params.push(`%${search}%`);
      paramIndex++;
    }

    query += ' ORDER BY e.event_date ASC';

    const result = await db.query(query, params);

    return res.json({
      success: true,
      data: result.rows,
    });
  } catch (error) {
    console.error('Get public events error:', error);
    return res.status(500).json({ error: 'Failed to fetch public events' });
  }
});

// Get single event
router.get('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const result = await db.query(`
      SELECT e.*, c.name as community_name
      FROM events e
      LEFT JOIN communities c ON e.community_id = c.id
      WHERE e.id = $1
    `, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }

    const event = result.rows[0];

    // Check access permissions for private events
    if (!event.is_public) {
      const isMember = req.user?.community_id === event.community_id;
      const isSponsor = req.user?.role === 'sponsor';
      const isAdmin = req.user?.isAdmin;

      if (!isMember && !isSponsor && !isAdmin) {
        return res.status(403).json({ error: 'This is a private event' });
      }
    }

    // Get posts count
    const postsResult = await db.query(
      'SELECT COUNT(*) as count FROM posts WHERE event_id = $1',
      [id]
    );

    event.posts_count = parseInt(postsResult.rows[0]?.count) || 0;

    return res.json({
      success: true,
      data: event,
    });
  } catch (error) {
    console.error('Get event error:', error);
    return res.status(500).json({ error: 'Failed to fetch event' });
  }
});

// Delete event (community admin only)
router.delete('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const user_community_id = req.user?.community_id;

    // Check ownership
    const checkResult = await db.query(
      'SELECT community_id FROM events WHERE id = $1',
      [id]
    );

    if (checkResult.rows.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }

    const event = checkResult.rows[0];

    if (event.community_id !== user_community_id && !req.user?.isAdmin) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Note: Posts linked to this event will have event_id set to NULL (ON DELETE SET NULL)
    await db.query('DELETE FROM events WHERE id = $1', [id]);

    return res.json({
      success: true,
      message: 'Event deleted successfully',
    });
  } catch (error) {
    console.error('Delete event error:', error);
    return res.status(500).json({ error: 'Failed to delete event' });
  }
});

// Pin/Unpin event
router.put('/:id/pin', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const user_community_id = req.user?.community_id;

    // Check ownership
    const checkResult = await db.query(
      'SELECT community_id, pinned FROM events WHERE id = $1',
      [id]
    );

    if (checkResult.rows.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }

    const event = checkResult.rows[0];

    if (event.community_id !== user_community_id && !req.user?.isAdmin) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Toggle pin status
    const newPinnedStatus = !event.pinned;

    const result = await db.query(
      'UPDATE events SET pinned = $1 WHERE id = $2 RETURNING *',
      [newPinnedStatus, id]
    );

    return res.json({
      success: true,
      data: result.rows[0],
      message: `Event ${newPinnedStatus ? 'pinned' : 'unpinned'} successfully`,
    });
  } catch (error) {
    console.error('Pin event error:', error);
    return res.status(500).json({ error: 'Failed to pin/unpin event' });
  }
});

// Get posts linked to event
router.get('/:id/posts', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    // Check if event exists and get community
    const eventResult = await db.query(
      'SELECT community_id, is_public FROM events WHERE id = $1',
      [id]
    );

    if (eventResult.rows.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }

    const event = eventResult.rows[0];

    // Check access for private events
    if (!event.is_public) {
      const isMember = req.user?.community_id === event.community_id;
      const isSponsor = req.user?.role === 'sponsor';
      const isAdmin = req.user?.isAdmin;

      if (!isMember && !isSponsor && !isAdmin) {
        return res.status(403).json({ error: 'Access denied' });
      }
    }

    // Get posts
    const result = await db.query(`
      SELECT p.*, e.title as event_name, e.event_date, e.is_public as is_event_public
      FROM posts p
      LEFT JOIN events e ON p.event_id = e.id
      WHERE p.event_id = $1
      ORDER BY p.created_at DESC
    `, [id]);

    return res.json({
      success: true,
      data: result.rows,
    });
  } catch (error) {
    console.error('Get event posts error:', error);
    return res.status(500).json({ error: 'Failed to fetch event posts' });
  }
});

// Update event status (can be called by cron or manually)
router.put('/:id/status', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status || !['upcoming', 'registration_closed', 'today', 'completed', 'cancelled'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const user_community_id = req.user?.community_id;

    // Check ownership
    const checkResult = await db.query(
      'SELECT community_id FROM events WHERE id = $1',
      [id]
    );

    if (checkResult.rows.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }

    if (checkResult.rows[0].community_id !== user_community_id && !req.user?.isAdmin) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const result = await db.query(
      'UPDATE events SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *',
      [status, id]
    );

    return res.json({
      success: true,
      data: result.rows[0],
      message: 'Event status updated',
    });
  } catch (error) {
    console.error('Update event status error:', error);
    return res.status(500).json({ error: 'Failed to update event status' });
  }
});

export default router;