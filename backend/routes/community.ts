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

<<<<<<< HEAD
// Get current user's community feed (events + posts)
router.get('/feed', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const community_id = Number(req.user?.community_id);
    console.log("=== FEED DEBUG ===");
    console.log("community_id:", community_id);
    console.log("community_id type:", typeof community_id);
    console.log("user:", req.user);
    if (!community_id) {
      return res.status(400).json({ error: 'Community ID required' });
=======
// Get current user's community feed
router.get('/feed', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    // ✅ Get user's first community from community_members table
    const userCommunityResult = await db.query(`
      SELECT community_id FROM community_members WHERE user_id = $1
      UNION
      SELECT id as community_id FROM communities WHERE admin_id = $1
      LIMIT 1
    `, [userId]);

    if (userCommunityResult.rows.length === 0) {
      return res.status(400).json({ error: 'You are not a member of any community' });
>>>>>>> main
    }

    const community_id = userCommunityResult.rows[0].community_id;
    const { search } = req.query;
    const searchString = typeof search === 'string' ? search : undefined;

<<<<<<< HEAD
    const isMember = req.user?.community_id === community_id;
    const isAdmin = req.user?.isAdmin;

    if (!isMember && !isAdmin) {
      return res.status(403).json({ error: 'You must be a member to view this community feed' });
    }

    // Use new tables and columns
    let eventsQuery = `
      SELECT id,heading, event_date, event_time, location, access_type, category, description, image_urls, document_urls, created_at
      FROM events1 
      WHERE community_id = $1
    `;
    let postsQuery = `
      SELECT id,caption, label, link, image_urls, document_urls, created_at
      FROM posts1 
      WHERE community_id = $1
    `;

    const params: any[] = [community_id];

    if (searchString) {
      eventsQuery += ` AND heading ILIKE $2`;
      postsQuery += ` AND caption ILIKE $2`;
=======
    let eventsQuery = `SELECT id, title, description, image_url, is_public, created_at FROM events WHERE community_id = $1`;
    let postsQuery  = `SELECT id, caption, description, image_url, created_at FROM posts WHERE community_id = $1`;
    const params: any[] = [community_id];

    if (searchString) {
      eventsQuery += ` AND title ILIKE $2`;
      postsQuery  += ` AND caption ILIKE $2`;
>>>>>>> main
      params.push(`%${searchString}%`);
    }

    const eventsResult = await db.query(eventsQuery + ' ORDER BY created_at DESC', params);
<<<<<<< HEAD
    const postsResult = await db.query(postsQuery + ' ORDER BY created_at DESC', params);
    console.log("Posts result:", postsResult.rows);   // ✅ add this
    console.log("Events result:", eventsResult.rows); // ✅ add this
=======
    const postsResult  = await db.query(postsQuery  + ' ORDER BY created_at DESC', params);
>>>>>>> main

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

router.get('/:id/feed', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const community_id = parseInt(req.params.id);
<<<<<<< HEAD
    const { search } = req.query;
    const searchString = typeof search === 'string' ? search : undefined;

    const isMember = req.user?.community_id === community_id;
    const isAdmin = req.user?.isAdmin;

    if (!isMember && !isAdmin) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Use new tables and columns
    let eventsQuery = `
      SELECT id,heading, event_date, event_time, location, access_type, category, description, image_urls, document_urls, created_at
      FROM events1 
      WHERE community_id = $1
    `;
    let postsQuery = `
      SELECT id,caption, label, link, image_urls, document_urls, created_at
      FROM posts1 
      WHERE community_id = $1
    `;

    const params: any[] = [community_id];

    if (searchString) {
      eventsQuery += ` AND heading ILIKE $2`;
      postsQuery += ` AND caption ILIKE $2`;
=======
    const userId = req.user?.id;
    const { search } = req.query;
    const searchString = typeof search === 'string' ? search : undefined;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // ✅ FIXED: Check if user is a member OR is the community admin OR is platform admin
    const membershipCheck = await db.query(`
      SELECT 1 FROM community_members 
      WHERE user_id = $1 AND community_id = $2
      UNION
      SELECT 1 FROM communities 
      WHERE id = $2 AND admin_id = $1
    `, [userId, community_id]);

    const isPlatformAdmin = req.user?.isAdmin;
    const hasAccess = membershipCheck.rows.length > 0 || isPlatformAdmin;

    if (!hasAccess) {
      console.log(`❌ Access denied: User ${userId} tried to access community ${community_id}`);
      console.log(`Membership check result:`, membershipCheck.rows);
      return res.status(403).json({ error: 'Access denied' });
    }

    let eventsQuery = `SELECT id, title, description, image_url, is_public, created_at FROM events WHERE community_id = $1`;
    let postsQuery  = `SELECT id, caption, description, image_url, created_at FROM posts WHERE community_id = $1`;
    const params: any[] = [community_id];

    if (searchString) {
      eventsQuery += ` AND title ILIKE $2`;
      postsQuery  += ` AND caption ILIKE $2`;
>>>>>>> main
      params.push(`%${searchString}%`);
    }

    const eventsResult = await db.query(eventsQuery + ' ORDER BY created_at DESC', params);
    const postsResult  = await db.query(postsQuery  + ' ORDER BY created_at DESC', params);

<<<<<<< HEAD
    return res.json({
      success: true,
      data: {
        events: eventsResult.rows,
        posts: postsResult.rows,
      }
    });
=======
    //console.log(`✅ Feed access granted for user ${userId} to community ${community_id}`);
    //console.log(`Found ${eventsResult.rows.length} events, ${postsResult.rows.length} posts`);

    return res.json({ success: true, data: { events: eventsResult.rows, posts: postsResult.rows } });
>>>>>>> main
  } catch (error) {
    console.error('Get feed by ID error:', error);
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

// ==========================================
// DELETE: User leaves a community
// ==========================================
router.delete('/:id/leave', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    const communityId = req.params.id;

    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    // Start a SQL Transaction so if one step fails, they all roll back safely
    await db.query('BEGIN');
    
    // 1. Remove them from the junction table
    await db.query(
      'DELETE FROM community_members WHERE user_id = $1 AND community_id = $2',
      [userId, communityId]
    );
    
    // 2. Delete their original join request so they can easily rejoin later if they want
    await db.query(
      'DELETE FROM join_requests WHERE user_id = $1 AND community_id = $2',
      [userId, communityId]
    );

    // 3. Decrement the community's total member count
    await db.query(
      'UPDATE communities SET member_count = GREATEST(member_count - 1, 0) WHERE id = $1',
      [communityId]
    );

    await db.query('COMMIT');

    return res.json({ success: true, message: 'Successfully left the community' });

  } catch (error) {
    await db.query('ROLLBACK');
    console.error('Error leaving community:', error);
    return res.status(500).json({ error: 'Failed to leave community' });
  }
});

// DELETE: Admin removes a member
// ==========================================
router.delete('/members/:userId', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    // Note: We use the admin's community ID from their token/array
    const community_id = req.user?.community_ids?.[0] || req.user?.community_id; 
    const { userId } = req.params; // The ID of the person getting kicked!

    if (!community_id) return res.status(400).json({ error: 'Community ID required' });

    await db.query('BEGIN');
    
    // 1. Remove them from the junction table
    await db.query(
      'DELETE FROM community_members WHERE user_id = $1 AND community_id = $2',
      [userId, community_id]
    );
    
    // 2. Delete their original join request (so they can test re-joining)
    await db.query(
      'DELETE FROM join_requests WHERE user_id = $1 AND community_id = $2',
      [userId, community_id]
    );

    // 3. Decrement the community's total member count
    await db.query(
      'UPDATE communities SET member_count = GREATEST(member_count - 1, 0) WHERE id = $1',
      [community_id]
    );

    await db.query('COMMIT');

    return res.json({ success: true, message: 'Member removed successfully' });
  } catch (error) {
    await db.query('ROLLBACK');
    console.error('Remove member error:', error);
    return res.status(500).json({ error: 'Failed to remove member' });
  }
});

export default router;