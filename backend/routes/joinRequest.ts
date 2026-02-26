// src/routes/joinRequest.ts
import { Router, Response } from 'express';
import db from '../db';
import { authenticate, AuthRequest } from '../middleware/auth';
import { requireRole, requireApproval } from '../middleware/roleCheck';

const router = Router();

// Send join request (any user)
router.post('/', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { community_id } = req.body;
    const user_id = req.user?.id;

    if (!community_id) {
      return res.status(400).json({ error: 'Community ID is required' });
    }

    // Check if user is already a member
    const memberCheck = await db.query(
      'SELECT user_id FROM community_members WHERE user_id = $1 AND community_id = $2',
      [user_id, community_id]
    );

    if (memberCheck.rows.length > 0) {
      return res.status(400).json({ error: 'You are already a member of this community' });
    }

    // Check if request already exists
    const existingCheck = await db.query(
      'SELECT id, status FROM join_requests WHERE user_id = $1 AND community_id = $2',
      [user_id, community_id]
    );

    if (existingCheck.rows.length > 0) {
      const status = existingCheck.rows[0].status;
      return res.status(400).json({ 
        error: `You already have a ${status} join request for this community` 
      });
    }

    // Get user info
    const userResult = await db.query(
      'SELECT full_name, email FROM users WHERE id = $1',
      [user_id]
    );

    const user = userResult.rows[0];

    // Create join request
    const result = await db.query(
      `INSERT INTO join_requests (user_id, community_id, status)
       VALUES ($1, $2, 'pending')
       RETURNING *`,
      [user_id, community_id]
    );

    const joinRequest = {
      ...result.rows[0],
      name: user.full_name || 'Unknown',
      email: user.email,
    };

// --- NOTIFY THE COMMUNITY ADMIN ---
    
  // 1. Get the Admin's user_id and the club's name directly from the communities table
  const communityResult = await db.query(
    'SELECT admin_id, name FROM communities WHERE id = $1',
    [community_id]
  );

  if (communityResult.rows.length > 0) {
    const adminId = communityResult.rows[0].admin_id;
    const clubName = communityResult.rows[0].name;
    
    // 2. Insert the notification (REMOVED 'title' to perfectly match the database schema!)
    await db.query(
      `INSERT INTO notifications (user_id, type, message)
        VALUES ($1, 'JOIN_REQUEST', $2)`,
      [adminId, `New Join Request: ${user.full_name || 'Someone'} requested to join ${clubName}.`]
    );
  }

    return res.status(201).json({
      success: true,
      data: joinRequest,
      message: 'Join request sent successfully',
    });
  } catch (error: any) {
    if (error.code === '23505') {
      return res.status(400).json({ error: 'Join request already exists' });
    }
    console.error('Send join request error:', error);
    return res.status(500).json({ error: 'Failed to send join request' });
  }
});

// Get all join requests (community admin)
router.get('/', authenticate, requireRole('community_admin'), requireApproval, async (req: AuthRequest, res: Response) => {
  try {
    const community_id = req.user?.community_id;

    const result = await db.query(
      `SELECT jr.*, u.full_name as name, u.email
       FROM join_requests jr
       JOIN users u ON jr.user_id = u.id
       WHERE jr.community_id = $1 AND jr.status = 'pending'
       ORDER BY jr.created_at DESC`,
      [community_id]
    );

    return res.json({
      success: true,
      data: result.rows,
    });
  } catch (error) {
    console.error('Get join requests error:', error);
    return res.status(500).json({ error: 'Failed to fetch join requests' });
  }
});

// Get join request by ID
router.get('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const result = await db.query(
      `SELECT jr.*, u.full_name as name, u.email
       FROM join_requests jr
       JOIN users u ON jr.user_id = u.id
       WHERE jr.id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Join request not found' });
    }

    return res.json({
      success: true,
      data: result.rows[0],
    });
  } catch (error) {
    console.error('Get join request error:', error);
    return res.status(500).json({ error: 'Failed to fetch join request' });
  }
});

// Accept join request
router.put('/:id/accept', authenticate, requireRole('community_admin'), requireApproval, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const community_id = req.user?.community_id;

    // Get join request
    const requestResult = await db.query(
      'SELECT user_id, community_id, status FROM join_requests WHERE id = $1',
      [id]
    );

    if (requestResult.rows.length === 0) {
      return res.status(404).json({ error: 'Join request not found' });
    }

    const joinRequest = requestResult.rows[0];

    // Check ownership
    if (joinRequest.community_id !== community_id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    if (joinRequest.status !== 'pending') {
      return res.status(400).json({ error: 'This request has already been processed' });
    }

    // Start transaction
    await db.query('BEGIN');

    try {
      // Update join request status
      await db.query(
        'UPDATE join_requests SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
        ['approved', id]
      );

      // Add user to community
      await db.query(
        'INSERT INTO community_members (community_id, user_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
        [community_id, joinRequest.user_id]
      );

      // Increment member count
      await db.query(
        'UPDATE communities SET member_count = member_count + 1 WHERE id = $1',
        [community_id]
      );

      await db.query('COMMIT');

      // TODO: Send notification to user

      return res.json({
        success: true,
        message: 'Join request accepted',
      });
    } catch (error) {
      await db.query('ROLLBACK');
      throw error;
    }
  } catch (error) {
    console.error('Accept join request error:', error);
    return res.status(500).json({ error: 'Failed to accept join request' });
  }
});

// Reject join request
router.put('/:id/reject', authenticate, requireRole('community_admin'), requireApproval, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const community_id = req.user?.community_id;

    // Get join request
    const requestResult = await db.query(
      'SELECT community_id, status FROM join_requests WHERE id = $1',
      [id]
    );

    if (requestResult.rows.length === 0) {
      return res.status(404).json({ error: 'Join request not found' });
    }

    const joinRequest = requestResult.rows[0];

    // Check ownership
    if (joinRequest.community_id !== community_id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    if (joinRequest.status !== 'pending') {
      return res.status(400).json({ error: 'This request has already been processed' });
    }

    // Update status
    await db.query(
      'UPDATE join_requests SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
      ['rejected', id]
    );

    // TODO: Send notification to user

    return res.json({
      success: true,
      message: 'Join request rejected',
    });
  } catch (error) {
    console.error('Reject join request error:', error);
    return res.status(500).json({ error: 'Failed to reject join request' });
  }
});

// Cancel own join request
router.delete('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const user_id = req.user?.id;

    const result = await db.query(
      'DELETE FROM join_requests WHERE id = $1 AND user_id = $2 AND status = $3 RETURNING id',
      [id, user_id, 'pending']
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Join request not found or cannot be cancelled' });
    }

    return res.json({
      success: true,
      message: 'Join request cancelled',
    });
  } catch (error) {
    console.error('Cancel join request error:', error);
    return res.status(500).json({ error: 'Failed to cancel join request' });
  }
});

// cancelling join request 2
// Cancel own join request by Community ID
router.delete('/cancel/:communityId', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { communityId } = req.params;
    const user_id = req.user?.id;

    const result = await db.query(
      'DELETE FROM join_requests WHERE community_id = $1 AND user_id = $2 AND status = $3 RETURNING id',
      [communityId, user_id, 'pending']
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'No pending request found to cancel' });
    }

    return res.json({
      success: true,
      message: 'Join request cancelled successfully',
    });
  } catch (error) {
    console.error('Cancel join request error:', error);
    return res.status(500).json({ error: 'Failed to cancel join request' });
  }
});

// Check if user has pending request for a community
router.get('/check/:community_id', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { community_id } = req.params;
    const user_id = req.user?.id;

    const result = await db.query(
      'SELECT id FROM join_requests WHERE user_id = $1 AND community_id = $2 AND status = $3',
      [user_id, community_id, 'pending']
    );

    return res.json({
      success: true,
      data: {
        has_pending: result.rows.length > 0,
      },
    });
  } catch (error) {
    console.error('Check pending request error:', error);
    return res.status(500).json({ error: 'Failed to check request status' });
  }
});

export default router;