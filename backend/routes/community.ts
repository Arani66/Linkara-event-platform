import { Router, Request, Response } from 'express'
import db from '../db'
import { verifyCommunityAdmin } from '../middleware/verifyCommunityAdmin'

const router = Router()

// All routes in this file are protected — user must be an approved community_admin
router.use(verifyCommunityAdmin)

// ============================================================
// EVENTS
// ============================================================

// GET /api/community/events
// Returns all events for this community.
// Supports ?search= to filter by title (case-insensitive).
router.get('/events', async (req: Request, res: Response) => {
  try {
    const communityId = req.communityId
    const search = (req.query.search as string || '').trim()

    let query = 'SELECT * FROM community_events WHERE community_id = $1'
    const params: unknown[] = [communityId]

    if (search) {
      query += ' AND LOWER(title) LIKE $2'
      params.push(`%${search.toLowerCase()}%`)
    }

    query += ' ORDER BY is_pinned DESC, created_at DESC'

    const result = await db.query(query, params)
    return res.json({ events: result.rows })
  } catch (err) {
    console.error(err)
    return res.status(500).json({ error: 'Internal server error' })
  }
})

// POST /api/community/events
// Creates a new event in this community.
// Body: { title, description, date, time, sponsor, is_public }
router.post('/events', async (req: Request, res: Response) => {
  try {
    const communityId = req.communityId
    const { title, description, date, time, sponsor, is_public } = req.body

    if (!title) {
      return res.status(400).json({ error: 'Title is required' })
    }

    const result = await db.query(
      `INSERT INTO community_events (community_id, title, description, date, time, sponsor, is_public)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [communityId, title, description || null, date || null, time || null, sponsor || null, is_public ?? true]
    )

    return res.status(201).json({ event: result.rows[0] })
  } catch (err) {
    console.error(err)
    return res.status(500).json({ error: 'Internal server error' })
  }
})

// DELETE /api/community/events/:id
// Deletes an event. Only deletes if it belongs to this community.
router.delete('/events/:id', async (req: Request, res: Response) => {
  try {
    const communityId = req.communityId
    const eventId = parseInt(req.params.id)

    const result = await db.query(
      'DELETE FROM community_events WHERE id = $1 AND community_id = $2 RETURNING id',
      [eventId, communityId]
    )

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Event not found' })
    }

    return res.json({ message: 'Event deleted successfully' })
  } catch (err) {
    console.error(err)
    return res.status(500).json({ error: 'Internal server error' })
  }
})

// PATCH /api/community/events/:id/pin
// Toggles the is_pinned flag on an event.
router.patch('/events/:id/pin', async (req: Request, res: Response) => {
  try {
    const communityId = req.communityId
    const eventId = parseInt(req.params.id)

    const result = await db.query(
      `UPDATE community_events
       SET is_pinned = NOT is_pinned, updated_at = now()
       WHERE id = $1 AND community_id = $2
       RETURNING *`,
      [eventId, communityId]
    )

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Event not found' })
    }

    return res.json({ event: result.rows[0] })
  } catch (err) {
    console.error(err)
    return res.status(500).json({ error: 'Internal server error' })
  }
})

// ============================================================
// POSTS
// ============================================================

// GET /api/community/posts
// Returns all posts for this community, newest first.
router.get('/posts', async (req: Request, res: Response) => {
  try {
    const communityId = req.communityId

    const result = await db.query(
      'SELECT * FROM community_posts WHERE community_id = $1 ORDER BY created_at DESC',
      [communityId]
    )

    return res.json({ posts: result.rows })
  } catch (err) {
    console.error(err)
    return res.status(500).json({ error: 'Internal server error' })
  }
})

// POST /api/community/posts
// Creates a new post in this community.
// Body: { caption, link, hashtags, image_url, event_id (optional) }
router.post('/posts', async (req: Request, res: Response) => {
  try {
    const communityId = req.communityId
    const { caption, link, hashtags, image_url, event_id } = req.body

    if (!caption) {
      return res.status(400).json({ error: 'Caption is required' })
    }

    // If event_id is provided, verify it belongs to this community
    if (event_id) {
      const eventCheck = await db.query(
        'SELECT id FROM community_events WHERE id = $1 AND community_id = $2',
        [event_id, communityId]
      )
      if (eventCheck.rows.length === 0) {
        return res.status(400).json({ error: 'Event not found in this community' })
      }
    }

    const result = await db.query(
      `INSERT INTO community_posts (community_id, event_id, caption, link, hashtags, image_url)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [
        communityId,
        event_id || null,
        caption,
        link || null,
        hashtags ? JSON.stringify(hashtags) : '[]',
        image_url || null
      ]
    )

    return res.status(201).json({ post: result.rows[0] })
  } catch (err) {
    console.error(err)
    return res.status(500).json({ error: 'Internal server error' })
  }
})

// DELETE /api/community/posts/:id
// Deletes a post. Only deletes if it belongs to this community.
router.delete('/posts/:id', async (req: Request, res: Response) => {
  try {
    const communityId = req.communityId
    const postId = parseInt(req.params.id)

    const result = await db.query(
      'DELETE FROM community_posts WHERE id = $1 AND community_id = $2 RETURNING id',
      [postId, communityId]
    )

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Post not found' })
    }

    return res.json({ message: 'Post deleted successfully' })
  } catch (err) {
    console.error(err)
    return res.status(500).json({ error: 'Internal server error' })
  }
})

// ============================================================
// JOIN REQUESTS
// ============================================================

// GET /api/community/join-requests
// Returns all pending join requests for this community.
// This feeds the notification bell count in TopBar.
router.get('/join-requests', async (req: Request, res: Response) => {
  try {
    const communityId = req.communityId

    const result = await db.query(
      `SELECT jr.id, jr.status, jr.created_at, u.id as user_id, u.first_name as name, u.email
       FROM join_requests jr
       JOIN users u ON jr.user_id = u.id
       WHERE jr.community_id = $1 AND jr.status = 'pending'
       ORDER BY jr.created_at DESC`,
      [communityId]
    )

    return res.json({ requests: result.rows })
  } catch (err) {
    console.error(err)
    return res.status(500).json({ error: 'Internal server error' })
  }
})

// POST /api/community/join-requests/:id/accept
// Accepts a join request.
router.post('/join-requests/:id/accept', async (req: Request, res: Response) => {
  try {
    const communityId = req.communityId
    const requestId = parseInt(req.params.id)

    const result = await db.query(
      `UPDATE join_requests
       SET status = 'accepted', reviewed_at = now()
       WHERE id = $1 AND community_id = $2 AND status = 'pending'
       RETURNING *`,
      [requestId, communityId]
    )

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Join request not found or already processed' })
    }

    return res.json({ message: 'Join request accepted successfully' })
  } catch (err) {
    console.error(err)
    return res.status(500).json({ error: 'Internal server error' })
  }
})

// POST /api/community/join-requests/:id/reject
// Rejects a join request.
router.post('/join-requests/:id/reject', async (req: Request, res: Response) => {
  try {
    const communityId = req.communityId
    const requestId = parseInt(req.params.id)

    const result = await db.query(
      `UPDATE join_requests
       SET status = 'rejected', reviewed_at = now()
       WHERE id = $1 AND community_id = $2 AND status = 'pending'
       RETURNING *`,
      [requestId, communityId]
    )

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Join request not found or already processed' })
    }

    return res.json({ message: 'Join request rejected successfully' })
  } catch (err) {
    console.error(err)
    return res.status(500).json({ error: 'Internal server error' })
  }
})

export default router