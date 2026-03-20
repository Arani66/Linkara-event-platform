// src/routes/event.ts
import { Router, Response } from 'express';
import db from '../db';
import { authenticate, AuthRequest } from '../middleware/auth';
import { upload } from '../middleware/upload';

const router = Router();

// Get all events (filtered)
router.get('/', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { is_public, search } = req.query;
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

    // Search filter
    if (search) {
      query += ` AND title ILIKE $${paramIndex}`;
      params.push(`%${search}%`);
      paramIndex++;
    }

    query += ' ORDER BY created_at DESC';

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
      WHERE e.is_public = true
    `;
    const params: any[] = [];
    let paramIndex = 1;

    if (search) {
      query += ` AND e.title ILIKE $${paramIndex}`;
      params.push(`%${search}%`);
      paramIndex++;
    }

    query += ' ORDER BY e.created_at DESC';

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

    return res.json({
      success: true,
      data: event,
    });
  } catch (error) {
    console.error('Get event error:', error);
    return res.status(500).json({ error: 'Failed to fetch event' });
  }
});

// CREATE EVENT (Community Admin only)
router.post('/', authenticate, upload.single('image'), async (req: AuthRequest, res: Response) => {
  try {
    if (req.user?.isAdmin) {
      return res.status(403).json({
        error: 'Main administrator cannot create events for communities',
      });
    }

    const { title, description, is_public } = req.body;
    const community_id = req.user?.community_id;

    console.log('Create event request:', { title, description, is_public, community_id });

    if (!community_id) {
      return res.status(400).json({ error: 'Community ID required' });
    }

    if (!title || !description) {
      return res.status(400).json({ error: 'Title and description are required' });
    }

    const image_url = req.file ? `/uploads/events/${req.file.filename}` : null;

    const result = await db.query(`
      INSERT INTO events (
        community_id, title, description, image_url, is_public
      ) VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `, [
      community_id,
      title,
      description,
      image_url,
      is_public === 'true' || is_public === true,
    ]);

    console.log('Event created successfully:', result.rows[0]);

    return res.status(201).json({
      success: true,
      data: result.rows[0],
      message: 'Event created successfully',
    });
  } catch (error) {
    console.error('Create event error:', error);
    return res.status(500).json({ error: 'Failed to create event' });
  }
});

// UPDATE EVENT (Community Admin only)
router.put('/:id', authenticate, upload.single('image'), async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { title, description, is_public } = req.body;
    const user_community_id = req.user?.community_id;

    console.log('Update event request:', { id, title, description, is_public });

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

    const image_url = req.file ? `/uploads/events/${req.file.filename}` : undefined;

    const updates: string[] = [];
    const params: any[] = [];
    let paramIndex = 1;

    if (title) {
      updates.push(`title = $${paramIndex}`);
      params.push(title);
      paramIndex++;
    }

    if (description) {
      updates.push(`description = $${paramIndex}`);
      params.push(description);
      paramIndex++;
    }

    if (is_public !== undefined) {
      updates.push(`is_public = $${paramIndex}`);
      params.push(is_public === 'true' || is_public === true);
      paramIndex++;
    }

    if (image_url) {
      updates.push(`image_url = $${paramIndex}`);
      params.push(image_url);
      paramIndex++;
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    updates.push(`updated_at = CURRENT_TIMESTAMP`);
    params.push(id);

    const result = await db.query(
      `UPDATE events SET ${updates.join(', ')} WHERE id = $${paramIndex} RETURNING *`,
      params
    );

    console.log('Event updated successfully:', result.rows[0]);

    return res.json({
      success: true,
      data: result.rows[0],
      message: 'Event updated successfully',
    });
  } catch (error) {
    console.error('Update event error:', error);
    return res.status(500).json({ error: 'Failed to update event' });
  }
});

// DELETE EVENT (community admin only)
router.delete('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const user_community_id = req.user?.community_id;
    const isMainAdmin = !!req.user?.isAdmin;

    // Check ownership
    const checkResult = await db.query(
      'SELECT id, community_id, title FROM events WHERE id = $1',
      [id]
    );

    if (checkResult.rows.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }

    const event = checkResult.rows[0];

    if (event.community_id !== user_community_id && !req.user?.isAdmin) {
      return res.status(403).json({ error: 'Access denied' });
    }

    if (isMainAdmin) {
      const adminResult = await db.query(
        'SELECT admin_id FROM communities WHERE id = $1',
        [event.community_id]
      );
      const communityAdminId = adminResult.rows[0]?.admin_id;

      if (communityAdminId) {
        await db.query(
          `INSERT INTO notifications (user_id, type, message)
           VALUES ($1, 'SYSTEM', $2)`,
          [
            communityAdminId,
            `A main administrator removed an event in your community${event.title ? `: ${event.title}` : '.'}`,
          ]
        );
      }
    }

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

export default router;