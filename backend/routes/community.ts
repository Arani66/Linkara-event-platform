// src/routes/community.ts
import { Router, Response } from 'express';
import db from '../db';
import { authenticate, AuthRequest } from '../middleware/auth';
import { requireAdmin } from '../middleware/roleCheck';
import {upload} from '../config/cloudinary';
import cloudinary from '../config/cloudinary';

const router = Router();

function normalizeAssetUrl(url: string, type: 'image' | 'raw' = 'image'): string {
  if (!url) return url;

  const trimmed = String(url).trim();
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }

  // Legacy records may store Cloudinary public IDs as /uploads/<id>.
  if (trimmed.startsWith('/uploads/')) {
    const publicId = trimmed.replace(/^\/uploads\//, '');
    const hasExtension = /\.[a-z0-9]+$/i.test(publicId);

    if (!hasExtension) {
      const folder = type === 'raw' ? 'linkara_documents' : 'linkara_images';
      return cloudinary.url(`${folder}/${publicId}`, {
        secure: true,
        resource_type: type,
      });
    }

    // Keep old static-file paths untouched for environments that still serve local uploads.
    return trimmed;
  }

  return trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
}

function normalizeMediaRow(row: any) {
  return {
    ...row,
    image_urls: Array.isArray(row.image_urls)
      ? row.image_urls.map((u: string) => normalizeAssetUrl(u, 'image'))
      : row.image_urls,
    document_urls: Array.isArray(row.document_urls)
      ? row.document_urls.map((u: string) => normalizeAssetUrl(u, 'raw'))
      : row.document_urls,
  };
}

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
    // Allow main admins to specify community_id via query parameter
    const community_id = req.query.community_id 
      ? parseInt(req.query.community_id as string) 
      : req.user?.community_id;
    
    if (!community_id) return res.status(400).json({ error: 'Community ID required' });

    const memberResult = await db.query(`
      SELECT COUNT(*) as count 
      FROM users u
      JOIN community_members cm ON u.id = cm.user_id
      WHERE cm.community_id = $1 
        AND u.role != 'community_admin'
      `, [community_id]);
    const postsResult  = await db.query('SELECT COUNT(*) as count FROM posts WHERE community_id = $1', [community_id]);
    const eventsResult = await db.query('SELECT COUNT(*) as count FROM events WHERE community_id = $1', [community_id]);

    return res.json({
      success: true,
      data: {
        member_count: parseInt(memberResult.rows[0]?.count) || 0,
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
    // Allow main admins to specify community_id via query parameter
    const community_id = req.query.community_id 
      ? parseInt(req.query.community_id as string) 
      : req.user?.community_id;
    
    if (!community_id) return res.status(400).json({ error: 'Community ID required' });

    const result = await db.query(`
      SELECT u.id, u.full_name, u.email, u.profile_image_url, cm.joined_at
      FROM users u
      JOIN community_members cm ON u.id = cm.user_id
      WHERE cm.community_id = $1
        AND u.role != 'community_admin'
      ORDER BY cm.joined_at DESC
    `, [community_id]);

    return res.json({ success: true, data: result.rows });
  } catch (error) {
    console.error('Get members error:', error);
    return res.status(500).json({ error: 'Failed to fetch members' });
  }
});

// Get current user's community feed (events + posts)
router.get('/feed', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    let community_id: number;

    // Allow main admins to specify community_id via query parameter
    if (req.query.community_id) {
      community_id = parseInt(req.query.community_id as string);
    } else {
      // Get user's first community from community_members table
      const userCommunityResult = await db.query(`
        SELECT community_id FROM community_members WHERE user_id = $1
        UNION
        SELECT id as community_id FROM communities WHERE admin_id = $1
        LIMIT 1
      `, [userId]);

      if (userCommunityResult.rows.length === 0) {
        return res.status(400).json({ error: 'You are not a member of any community' });
      }

      community_id = userCommunityResult.rows[0].community_id;
    }

    const { search } = req.query;
    const searchString = typeof search === 'string' ? search : undefined;

    // Use new tables and columns
    let eventsQuery = `
      SELECT id, heading, event_date, event_time, location, access_type, category, description, image_urls, document_urls, created_at
      FROM events1 
      WHERE community_id = $1
    `;
    let postsQuery = `
      SELECT id,heading,caption, label, link, image_urls, document_urls, created_at
      FROM posts1 
      WHERE community_id = $1
    `;

    const params: any[] = [community_id];

    if (searchString) {
      eventsQuery += ` AND heading ILIKE $2`;
      postsQuery  += ` AND caption ILIKE $2`;
      params.push(`%${searchString}%`);
    }

    const eventsResult = await db.query(eventsQuery + ' ORDER BY created_at DESC', params);
    const postsResult  = await db.query(postsQuery  + ' ORDER BY created_at DESC', params);

    const normalizedEvents = eventsResult.rows.map(normalizeMediaRow);
    const normalizedPosts = postsResult.rows.map(normalizeMediaRow);

    return res.json({ success: true, data: { events: normalizedEvents, posts: normalizedPosts } });
  } catch (error) {
    console.error('Get feed error:', error);
    return res.status(500).json({ error: 'Failed to fetch community feed' });
  }
});

// Get specific community stats
router.get('/:id/stats', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const community_id = parseInt(req.params.id);
    const memberResult = await db.query(`
    SELECT COUNT(*) as count 
    FROM users u
    JOIN community_members cm ON u.id = cm.user_id
    WHERE cm.community_id = $1 
      AND u.role != 'community_admin'
    `, [community_id]);
    const postsResult  = await db.query('SELECT COUNT(*) as count FROM posts WHERE community_id = $1', [community_id]);
    const eventsResult = await db.query('SELECT COUNT(*) as count FROM events WHERE community_id = $1', [community_id]);

    return res.json({
      success: true,
      data: {
        member_count: parseInt(memberResult.rows[0]?.count) || 0,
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
      SELECT u.id, u.full_name, u.email, u.profile_image_url, cm.joined_at
      FROM users u
      JOIN community_members cm ON u.id = cm.user_id
      WHERE cm.community_id = $1
        AND u.role != 'community_admin'
      ORDER BY cm.joined_at DESC
    `, [community_id]);

    return res.json({ success: true, data: result.rows });
  } catch (error) {
    console.error('Get members error:', error);
    return res.status(500).json({ error: 'Failed to fetch members' });
  }
});

// Get specific community feed by ID
router.get('/:id/feed', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const community_id = parseInt(req.params.id);
    const userId = req.user?.id;
    const { search } = req.query;
    const searchString = typeof search === 'string' ? search : undefined;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Check if user is a member OR is the community admin OR is platform admin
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
      return res.status(403).json({ error: 'Access denied' });
    }

    // Use new tables and columns
    let eventsQuery = `
      SELECT id, heading, event_date, event_time, location, access_type, category, description, image_urls, document_urls, created_at
      FROM events1 
      WHERE community_id = $1
    `;
    let postsQuery = `
      SELECT id, heading,caption, label, link, image_urls, document_urls, created_at
      FROM posts1 
      WHERE community_id = $1
    `;

    const params: any[] = [community_id];

    if (searchString) {
      eventsQuery += ` AND heading ILIKE $2`;
      postsQuery  += ` AND caption ILIKE $2`;
      params.push(`%${searchString}%`);
    }

    const eventsResult = await db.query(eventsQuery + ' ORDER BY created_at DESC', params);
    const postsResult  = await db.query(postsQuery  + ' ORDER BY created_at DESC', params);

    const normalizedEvents = eventsResult.rows.map(normalizeMediaRow);
    const normalizedPosts = postsResult.rows.map(normalizeMediaRow);

    return res.json({ success: true, data: { events: normalizedEvents, posts: normalizedPosts } });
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

    const logo_url = req.file ? req.file.path : null;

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

    const logo_url = req.file ? req.file.path : undefined;
    const updates: string[] = [];
    const params: any[] = [];
    let paramIndex = 1;

    if (name)                      { updates.push(`name = $${paramIndex}`);        params.push(name);        paramIndex++; }
    if (description !== undefined) { updates.push(`description = $${paramIndex}`); params.push(description); paramIndex++; }
    if (logo_url)                  { updates.push(`logo_url = $${paramIndex}`);    params.push(logo_url);    paramIndex++; }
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

// DELETE: User leaves a community
router.delete('/:id/leave', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    const communityId = req.params.id;

    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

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

    await db.query('COMMIT');

    return res.json({ success: true, message: 'Successfully left the community' });
  } catch (error) {
    await db.query('ROLLBACK');
    console.error('Error leaving community:', error);
    return res.status(500).json({ error: 'Failed to leave community' });
  }
});

// DELETE: Admin removes a member
router.delete('/members/:userId', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    if (req.user?.isAdmin) {
      return res.status(403).json({
        error: 'Main administrator cannot remove community members from this list',
      });
    }

    const community_id = req.query.community_id
      ? parseInt(req.query.community_id as string)
      : (req.user?.community_ids?.[0] || req.user?.community_id);
    const { userId } = req.params;

    if (!community_id) return res.status(400).json({ error: 'Community ID required' });

    const communityResult = await db.query('SELECT name FROM communities WHERE id = $1', [community_id]);
    const communityName = communityResult.rows.length > 0 ? communityResult.rows[0].name : 'the community';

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

    // Send the "You've been removed" notification to the user
    await db.query(
      `INSERT INTO notifications (user_id, type, message) 
       VALUES ($1, 'SYSTEM', $2)`,
      [userId, `You are no longer a member of ${communityName}.`]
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