// src/routes/proposal.ts
import { Router, Response } from 'express';
import db from '../db';
import { authenticate, AuthRequest } from '../middleware/auth';
import { requireRole, requireApproval } from '../middleware/roleCheck';
import { upload } from '../middleware/upload';

const router = Router();

// ===== COMMUNITY ADMIN ROUTES =====

// Create proposal
router.post(
  '/',
  authenticate,
  requireRole('community_admin'),
  requireApproval,
  upload.single('pdf'),
  async (req: AuthRequest, res: Response) => {
    try {
      console.log('🔍 User:', req.user);
      console.log('📦 Request Body:', req.body);
      console.log('📎 File:', req.file);

      const { event_name, category, budget, deadline, sponsor_id, sponsor_name, status } = req.body;
      const community_id = req.user?.community_id;

      console.log('📋 Extracted values:', { event_name, category, budget, community_id });

      if (!community_id) {
        return res.status(400).json({ error: 'Community admin must be assigned to a community' });
      }

      if (!event_name || !category || !budget || parseFloat(budget) <= 0) {
        console.log('❌ Validation failed - Missing fields:', {
          has_event_name: !!event_name,
          has_category: !!category,
          has_budget: !!budget,
        });
        return res.status(400).json({ error: 'Event name, category, and a valid budget are required' });
      }

      const pdf_file_url = req.file ? `/uploads/proposals/${req.file.filename}` : null;

      let actualSponsorId = null;
      if (sponsor_id) {
        const sponsorResult = await db.query(
          'SELECT id FROM sponsors WHERE user_id = $1',
          [sponsor_id]
        );
        actualSponsorId = sponsorResult.rows[0]?.id || null;
      }

      const result = await db.query(
        `INSERT INTO proposals 
          (community_id, event_name, category, budget, deadline, sponsor_id, sponsor_name, status, pdf_file_url, sponsor_decision) 
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'pending') 
          RETURNING *`,
        [
          community_id,
          event_name,
          category,
          parseFloat(budget),
          deadline || null,
          actualSponsorId,
          sponsor_name || null,
          status || 'draft',
          pdf_file_url,
        ]
      );

      console.log('✅ Proposal created:', result.rows[0]);

      // ✅ Send notification to sponsor if proposal is submitted (not draft)
      if (status === 'sent' && actualSponsorId) {
        try {
          // Get sponsor's user_id
          const sponsorUserResult = await db.query(
            'SELECT user_id FROM sponsors WHERE id = $1',
            [actualSponsorId]
          );
          const sponsorUserId = sponsorUserResult.rows[0]?.user_id;

          // Get community name
          const communityResult = await db.query(
            'SELECT name FROM communities WHERE id = $1',
            [community_id]
          );
          const communityName = communityResult.rows[0]?.name || 'A community';

          if (sponsorUserId) {
            await db.query(
              `INSERT INTO notifications (user_id, type, message, related_id, is_read, created_at)
               VALUES ($1, 'PROPOSAL', $2, $3, false, NOW())`,
              [
                sponsorUserId,
                `${communityName} sent you a new sponsorship proposal for "${event_name}"`,
                result.rows[0].id,
              ]
            );
            console.log('🔔 Notification sent to sponsor user_id:', sponsorUserId);
          }
        } catch (notifError) {
          // Don't fail the whole request if notification fails
          console.error('Failed to send notification:', notifError);
        }
      }

      return res.status(201).json({
        success: true,
        data: result.rows[0],
        message: 'Proposal created successfully',
      });
    } catch (error) {
      console.error('Create proposal error:', error);
      return res.status(500).json({ error: 'Failed to create proposal' });
    }
  }
);

// Get all proposals (community admin)
router.get(
  '/',
  authenticate,
  requireRole('community_admin'),
  requireApproval,
  async (req: AuthRequest, res: Response) => {
    try {
      const community_id = req.user?.community_id;
      const { status, sponsor_decision, search } = req.query;

      let query = 'SELECT * FROM proposals WHERE community_id = $1';
      const params: any[] = [community_id];
      let paramIndex = 2;

      if (status && status !== 'ALL') {
        query += ` AND status = $${paramIndex}`;
        params.push(status);
        paramIndex++;
      }

      if (sponsor_decision && sponsor_decision !== 'ALL') {
        query += ` AND sponsor_decision = $${paramIndex}`;
        params.push(sponsor_decision);
        paramIndex++;
      }

      if (search) {
        query += ` AND event_name ILIKE $${paramIndex}`;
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
      console.error('Get proposals error:', error);
      return res.status(500).json({ error: 'Failed to fetch proposals' });
    }
  }
);

// Get proposal by ID
router.get('/:id(\\d+)', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const result = await db.query(
      `SELECT p.*, c.name as community_name 
        FROM proposals p
        LEFT JOIN communities c ON p.community_id = c.id
        WHERE p.id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Proposal not found' });
    }

    const proposal = result.rows[0];

    const isCommunityAdmin = req.user?.role === 'community_admin' && req.user.community_id === proposal.community_id;
    const isSponsor = req.user?.role === 'sponsor' && proposal.sponsor_id === req.user.id;
    const isAdmin = req.user?.isAdmin;

    if (!isCommunityAdmin && !isSponsor && !isAdmin) {
      return res.status(403).json({ error: 'Access denied' });
    }

    return res.json({
      success: true,
      data: proposal,
    });
  } catch (error) {
    console.error('Get proposal error:', error);
    return res.status(500).json({ error: 'Failed to fetch proposal' });
  }
});

// Update proposal
router.put(
  '/:id(\\d+)',
  authenticate,
  requireRole('community_admin'),
  requireApproval,
  upload.single('pdf'),
  async (req: AuthRequest, res: Response) => {
    try {
      const { id } = req.params;
      const { event_name, category, budget, deadline, sponsor_id, sponsor_name, status } = req.body;
      const community_id = req.user?.community_id;

      const checkResult = await db.query('SELECT community_id, status FROM proposals WHERE id = $1', [id]);
      if (checkResult.rows.length === 0) {
        return res.status(404).json({ error: 'Proposal not found' });
      }
      if (checkResult.rows[0].community_id !== community_id) {
        return res.status(403).json({ error: 'Access denied' });
      }

      const previousStatus = checkResult.rows[0].status;

      const pdf_file_url = req.file ? `/uploads/proposals/${req.file.filename}` : undefined;

      const updates: string[] = [];
      const params: any[] = [];
      let paramIndex = 1;

      if (event_name) {
        updates.push(`event_name = $${paramIndex}`);
        params.push(event_name);
        paramIndex++;
      }
      if (category) {
        updates.push(`category = $${paramIndex}`);
        params.push(category);
        paramIndex++;
      }
      if (budget) {
        updates.push(`budget = $${paramIndex}`);
        params.push(parseFloat(budget));
        paramIndex++;
      }
      if (deadline !== undefined) {
        updates.push(`deadline = $${paramIndex}`);
        params.push(deadline || null);
        paramIndex++;
      }
      if (sponsor_id !== undefined) {
        updates.push(`sponsor_id = $${paramIndex}`);
        params.push(sponsor_id || null);
        paramIndex++;
      }
      if (sponsor_name !== undefined) {
        updates.push(`sponsor_name = $${paramIndex}`);
        params.push(sponsor_name);
        paramIndex++;
      }
      if (status) {
        updates.push(`status = $${paramIndex}`);
        params.push(status);
        paramIndex++;
      }
      if (pdf_file_url) {
        updates.push(`pdf_file_url = $${paramIndex}`);
        params.push(pdf_file_url);
        paramIndex++;
      }

      updates.push(`last_edited = CURRENT_TIMESTAMP`);

      params.push(id);

      const result = await db.query(
        `UPDATE proposals SET ${updates.join(', ')} WHERE id = $${paramIndex} RETURNING *`,
        params
      );

      console.log('✅ Proposal updated:', result.rows[0]);

      // ✅ Send notification to sponsor if proposal status just changed from draft → sent
      if (status === 'sent' && previousStatus !== 'sent' && result.rows[0].sponsor_id) {
        try {
          // Get sponsor's user_id
          const sponsorUserResult = await db.query(
            'SELECT user_id FROM sponsors WHERE id = $1',
            [result.rows[0].sponsor_id]
          );
          const sponsorUserId = sponsorUserResult.rows[0]?.user_id;

          // Get community name
          const communityResult = await db.query(
            'SELECT name FROM communities WHERE id = $1',
            [community_id]
          );
          const communityName = communityResult.rows[0]?.name || 'A community';

          if (sponsorUserId) {
            await db.query(
              `INSERT INTO notifications (user_id, type, message, related_id, is_read, created_at)
               VALUES ($1, 'PROPOSAL', $2, $3, false, NOW())`,
              [
                sponsorUserId,
                `${communityName} sent you a sponsorship proposal for "${result.rows[0].event_name}"`,
                result.rows[0].id,
              ]
            );
            console.log('🔔 Notification sent to sponsor user_id:', sponsorUserId);
          }
        } catch (notifError) {
          // Don't fail the whole request if notification fails
          console.error('Failed to send notification:', notifError);
        }
      }

      return res.json({
        success: true,
        data: result.rows[0],
        message: 'Proposal updated successfully',
      });
    } catch (error) {
      console.error('Update proposal error:', error);
      return res.status(500).json({ error: 'Failed to update proposal' });
    }
  }
);

// Delete proposal
router.delete(
  '/:id(\\d+)',
  authenticate,
  requireRole('community_admin'),
  requireApproval,
  async (req: AuthRequest, res: Response) => {
    try {
      const { id } = req.params;
      const community_id = req.user?.community_id;

      const result = await db.query(
        'DELETE FROM proposals WHERE id = $1 AND community_id = $2 RETURNING id',
        [id, community_id]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ error: 'Proposal not found or access denied' });
      }

      return res.json({
        success: true,
        message: 'Proposal deleted successfully',
      });
    } catch (error) {
      console.error('Delete proposal error:', error);
      return res.status(500).json({ error: 'Failed to delete proposal' });
    }
  }
);

// AI sponsor matching
router.post('/ai-match', authenticate, requireRole('community_admin'), async (req: AuthRequest, res: Response) => {
  try {
    const { event_name, category, budget } = req.body;

    if (!category || !budget) {
      return res.status(400).json({ error: 'Category and budget are required' });
    }

    const result = await db.query(`
      SELECT s.id, s.company_name as name, s.preferred_categories, s.min_budget, s.max_budget, s.past_categories
      FROM sponsors s
      JOIN users u ON s.user_id = u.id
      WHERE u.is_approved = true AND u.role = 'sponsor'
    `);

    const sponsors = result.rows;

    const matches = sponsors.map((sponsor: any) => {
      let score = 0;
      if (sponsor.preferred_categories && Array.isArray(sponsor.preferred_categories)) {
        if (sponsor.preferred_categories.includes(category)) {
          score += 40;
        }
      }
      const budgetNum = parseFloat(budget);
      if (sponsor.min_budget && sponsor.max_budget) {
        if (budgetNum >= sponsor.min_budget && budgetNum <= sponsor.max_budget) {
          score += 30;
        }
      }
      if (sponsor.past_categories && Array.isArray(sponsor.past_categories)) {
        if (sponsor.past_categories.includes(category)) {
          score += 20;
        }
      }
      score += Math.random() * 10;

      return {
        id: sponsor.id,
        name: sponsor.name,
        score: Math.min(100, Math.floor(score)),
      };
    });

    const topMatches = matches.sort((a: any, b: any) => b.score - a.score).slice(0, 5);

    return res.json({
      success: true,
      data: topMatches,
    });
  } catch (error) {
    console.error('AI match error:', error);
    return res.status(500).json({ error: 'Failed to match sponsors' });
  }
});

// ===== SPONSOR ROUTES =====

// Get received proposals (sponsor view)
router.get(
  '/received',
  authenticate,
  requireRole('sponsor'),
  requireApproval,
  async (req: AuthRequest, res: Response) => {
    try {
      const userResult = await db.query('SELECT id FROM sponsors WHERE user_id = $1', [req.user?.id]);
      const sponsor_id = userResult.rows[0]?.id;
      if (!sponsor_id) return res.json({ success: true, data: [] });

      const { decision, search } = req.query;

      let query = `
        SELECT p.*, c.name as community_name 
        FROM proposals p
        LEFT JOIN communities c ON p.community_id = c.id
        WHERE p.sponsor_id = $1 AND p.status = 'sent'
      `;
      const params: any[] = [sponsor_id];
      let paramIndex = 2;

      if (decision && decision !== 'ALL') {
        query += ` AND p.sponsor_decision = $${paramIndex}`;
        params.push(decision);
        paramIndex++;
      }

      if (search) {
        query += ` AND (p.event_name ILIKE $${paramIndex} OR c.name ILIKE $${paramIndex})`;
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
      console.error('Get received proposals error:', error);
      return res.status(500).json({ error: 'Failed to fetch proposals' });
    }
  }
);

// Accept proposal
router.put(
  '/:id(\\d+)/accept',
  authenticate,
  requireRole('sponsor'),
  requireApproval,
  async (req: AuthRequest, res: Response) => {
    try {
      const { id } = req.params;
      const userResult = await db.query('SELECT id FROM sponsors WHERE user_id = $1', [req.user?.id]);
      const sponsor_id = userResult.rows[0]?.id;
      if (!sponsor_id) return res.json({ success: true, data: [] });

      const result = await db.query(
        `UPDATE proposals 
         SET sponsor_decision = 'accepted' 
         WHERE id = $1 AND sponsor_id = $2 
         RETURNING *`,
        [id, sponsor_id]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ error: 'Proposal not found or access denied' });
      }

      return res.json({
        success: true,
        data: result.rows[0],
        message: 'Proposal accepted',
      });
    } catch (error) {
      console.error('Accept proposal error:', error);
      return res.status(500).json({ error: 'Failed to accept proposal' });
    }
  }
);

// Reject proposal
router.put(
  '/:id(\\d+)/reject',
  authenticate,
  requireRole('sponsor'),
  requireApproval,
  async (req: AuthRequest, res: Response) => {
    try {
      const { id } = req.params;
      const userResult = await db.query('SELECT id FROM sponsors WHERE user_id = $1', [req.user?.id]);
      const sponsor_id = userResult.rows[0]?.id;
      if (!sponsor_id) return res.json({ success: true, data: [] });

      const result = await db.query(
        `UPDATE proposals 
         SET sponsor_decision = 'rejected' 
         WHERE id = $1 AND sponsor_id = $2 
         RETURNING *`,
        [id, sponsor_id]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ error: 'Proposal not found or access denied' });
      }

      return res.json({
        success: true,
        data: result.rows[0],
        message: 'Proposal rejected',
      });
    } catch (error) {
      console.error('Reject proposal error:', error);
      return res.status(500).json({ error: 'Failed to reject proposal' });
    }
  }
);

// Bulk accept
router.put(
  '/bulk-accept',
  authenticate,
  requireRole('sponsor'),
  requireApproval,
  async (req: AuthRequest, res: Response) => {
    try {
      const { ids } = req.body;
      const userResult = await db.query('SELECT id FROM sponsors WHERE user_id = $1', [req.user?.id]);
      const sponsor_id = userResult.rows[0]?.id;
      if (!sponsor_id) return res.status(404).json({ error: 'Sponsor profile not found' });

      if (!Array.isArray(ids) || ids.length === 0) {
        return res.status(400).json({ error: 'ids array is required' });
      }

      const result = await db.query(
        `UPDATE proposals 
         SET sponsor_decision = 'accepted' 
         WHERE id = ANY($1::int[]) AND sponsor_id = $2
         RETURNING id`,
        [ids, sponsor_id]
      );

      return res.json({
        success: true,
        message: `${result.rows.length} proposals accepted`,
        count: result.rows.length,
      });
    } catch (error) {
      console.error('Bulk accept error:', error);
      return res.status(500).json({ error: 'Failed to accept proposals' });
    }
  }
);

// Bulk reject
router.put(
  '/bulk-reject',
  authenticate,
  requireRole('sponsor'),
  requireApproval,
  async (req: AuthRequest, res: Response) => {
    try {
      const { ids } = req.body;
      const userResult = await db.query('SELECT id FROM sponsors WHERE user_id = $1', [req.user?.id]);
      const sponsor_id = userResult.rows[0]?.id;
      if (!sponsor_id) return res.status(404).json({ error: 'Sponsor profile not found' });

      if (!Array.isArray(ids) || ids.length === 0) {
        return res.status(400).json({ error: 'ids array is required' });
      }

      const result = await db.query(
        `UPDATE proposals 
         SET sponsor_decision = 'rejected' 
         WHERE id = ANY($1::int[]) AND sponsor_id = $2
         RETURNING id`,
        [ids, sponsor_id]
      );

      return res.json({
        success: true,
        message: `${result.rows.length} proposals rejected`,
        count: result.rows.length,
      });
    } catch (error) {
      console.error('Bulk reject error:', error);
      return res.status(500).json({ error: 'Failed to reject proposals' });
    }
  }
);

// View/Download PDF
router.get('/:id(\\d+)/pdf', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const result = await db.query(
      'SELECT pdf_file_url, community_id, sponsor_id FROM proposals WHERE id = $1',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Proposal not found' });
    }

    const proposal = result.rows[0];
    const isCommunityAdmin =
      req.user?.role === 'community_admin' && req.user.community_id === proposal.community_id;
    const isSponsor = req.user?.role === 'sponsor' && proposal.sponsor_id === req.user.id;
    const isAdmin = req.user?.isAdmin;

    if (!isCommunityAdmin && !isSponsor && !isAdmin) {
      return res.status(403).json({ error: 'Access denied' });
    }

    if (!proposal.pdf_file_url) {
      return res.status(404).json({ error: 'No PDF attached to this proposal' });
    }

    return res.redirect(proposal.pdf_file_url);
  } catch (error) {
    console.error('View PDF error:', error);
    return res.status(500).json({ error: 'Failed to retrieve PDF' });
  }
});

// Get stats
router.get('/stats', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    let query = '';
    let params: any[] = [];

    if (req.user?.role === 'community_admin') {
      query = `
        SELECT 
          COUNT(*) as total,
          COUNT(*) FILTER (WHERE sponsor_decision = 'pending') as pending,
          COUNT(*) FILTER (WHERE sponsor_decision = 'accepted') as accepted,
          COUNT(*) FILTER (WHERE sponsor_decision = 'rejected') as rejected
        FROM proposals
        WHERE community_id = $1
      `;
      params = [req.user.community_id];
    } else if (req.user?.role === 'sponsor') {
      query = `
        SELECT 
          COUNT(*) as total,
          COUNT(*) FILTER (WHERE sponsor_decision = 'pending') as pending,
          COUNT(*) FILTER (WHERE sponsor_decision = 'accepted') as accepted,
          COUNT(*) FILTER (WHERE sponsor_decision = 'rejected') as rejected
        FROM proposals
        WHERE sponsor_id = $1
      `;
      const userResult = await db.query('SELECT id FROM sponsors WHERE user_id = $1', [req.user.id]);
      params = [userResult.rows[0]?.id];
    } else {
      return res.status(403).json({ error: 'Access denied' });
    }

    const result = await db.query(query, params);

    return res.json({
      success: true,
      data: result.rows[0],
    });
  } catch (error) {
    console.error('Stats error:', error);
    return res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

export default router;