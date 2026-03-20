// src/routes/post.ts
import { Router, Response } from 'express';
import db from '../db';
import { authenticate, AuthRequest } from '../middleware/auth';
import { upload } from '../middleware/upload';

const router = Router();

// Get all posts (filtered)
router.get('/', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { community_id, search } = req.query;

    let query = `
      SELECT p.*, c.name as community_name
      FROM posts p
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

    // Search filter
    if (search) {
      query += ` AND (p.caption ILIKE $${paramIndex} OR p.description ILIKE $${paramIndex})`;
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
      SELECT p.*, c.name as community_name
      FROM posts p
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

// CREATE POST (Community Admin only)
router.post('/', authenticate, upload.single('image'), async (req: AuthRequest, res: Response) => {
  try {
    if (req.user?.isAdmin) {
      return res.status(403).json({
        error: 'Main administrator cannot create posts for communities',
      });
    }

    const { caption, description } = req.body;
    const community_id = req.user?.community_id;

    console.log('Create post request:', { caption, description, community_id });

    if (!community_id) {
      return res.status(400).json({ error: 'Community ID required' });
    }

    if (!caption) {
      return res.status(400).json({ error: 'Caption is required' });
    }

    const image_url = req.file ? `/uploads/posts/${req.file.filename}` : null;

    const result = await db.query(`
      INSERT INTO posts (community_id, caption, description, image_url)
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `, [
      community_id,
      caption,
      description || null,
      image_url,
    ]);

    console.log('Post created successfully:', result.rows[0]);

    return res.status(201).json({
      success: true,
      data: result.rows[0],
      message: 'Post created successfully',
    });
  } catch (error) {
    console.error('Create post error:', error);
    return res.status(500).json({ error: 'Failed to create post' });
  }
});

// UPDATE POST (Community Admin only)
router.put('/:id', authenticate, upload.single('image'), async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { caption, description } = req.body;
    const user_community_id = req.user?.community_id;

    console.log('Update post request:', { id, caption, description });

    // Check ownership
    const checkResult = await db.query(
      'SELECT community_id FROM posts WHERE id = $1',
      [id]
    );

    if (checkResult.rows.length === 0) {
      return res.status(404).json({ error: 'Post not found' });
    }

    if (checkResult.rows[0].community_id !== user_community_id && !req.user?.isAdmin) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const image_url = req.file ? `/uploads/posts/${req.file.filename}` : undefined;

    const updates: string[] = [];
    const params: any[] = [];
    let paramIndex = 1;

    if (caption) {
      updates.push(`caption = $${paramIndex}`);
      params.push(caption);
      paramIndex++;
    }

    if (description !== undefined) {
      updates.push(`description = $${paramIndex}`);
      params.push(description || null);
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
      `UPDATE posts SET ${updates.join(', ')} WHERE id = $${paramIndex} RETURNING *`,
      params
    );

    console.log('Post updated successfully:', result.rows[0]);

    return res.json({
      success: true,
      data: result.rows[0],
      message: 'Post updated successfully',
    });
  } catch (error) {
    console.error('Update post error:', error);
    return res.status(500).json({ error: 'Failed to update post' });
  }
});

// DELETE POST (Community Admin only)
router.delete('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const user_community_id = req.user?.community_id;
    const isMainAdmin = !!req.user?.isAdmin;

    // Check ownership
    const checkResult = await db.query(
      'SELECT id, community_id, caption FROM posts WHERE id = $1',
      [id]
    );

    if (checkResult.rows.length === 0) {
      return res.status(404).json({ error: 'Post not found' });
    }

    if (checkResult.rows[0].community_id !== user_community_id && !req.user?.isAdmin) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const post = checkResult.rows[0];

    if (isMainAdmin) {
      const adminResult = await db.query(
        'SELECT admin_id FROM communities WHERE id = $1',
        [post.community_id]
      );
      const communityAdminId = adminResult.rows[0]?.admin_id;

      if (communityAdminId) {
        await db.query(
          `INSERT INTO notifications (user_id, type, message)
           VALUES ($1, 'SYSTEM', $2)`,
          [
            communityAdminId,
            `A main administrator removed a post in your community${post.caption ? `: ${post.caption}` : '.'}`,
          ]
        );
      }
    }

    await db.query('DELETE FROM posts WHERE id = $1', [id]);

    return res.json({
      success: true,
      message: 'Post deleted successfully',
    });
  } catch (error) {
    console.error('Delete post error:', error);
    return res.status(500).json({ error: 'Failed to delete post' });
  }
});

export default router;