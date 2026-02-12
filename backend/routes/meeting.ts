// src/routes/meeting.ts
import { Router, Response } from 'express';
import db from '../db';
import { authenticate, AuthRequest } from '../middleware/auth';
import { requireRole, requireApproval } from '../middleware/roleCheck';

const router = Router();

// ===== SPONSOR ROUTES =====

// Book meeting
router.post('/', authenticate, requireRole('sponsor'), requireApproval, async (req: AuthRequest, res: Response) => {
  try {
    const { community_admin_id, community_id, title, description, meeting_date, start_time, end_time } = req.body;
    const sponsor_id = req.user?.id;

    if (!community_admin_id || !community_id || !title || !meeting_date || !start_time || !end_time) {
      return res.status(400).json({ error: 'All required fields must be provided' });
    }

    // Check if slot is available
    const conflictCheck = await db.query(
      `SELECT id FROM meetings 
       WHERE community_admin_id = $1 
       AND meeting_date = $2 
       AND start_time < $4 
       AND end_time > $3
       AND status != 'cancelled'`,
      [community_admin_id, meeting_date, start_time, end_time]
    );

    if (conflictCheck.rows.length > 0) {
      return res.status(400).json({ error: 'This time slot is not available' });
    }

    const result = await db.query(
      `INSERT INTO meetings 
       (sponsor_id, community_admin_id, community_id, title, description, meeting_date, start_time, end_time, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'pending')
       RETURNING *`,
      [sponsor_id, community_admin_id, community_id, title, description || null, meeting_date, start_time, end_time]
    );

    // TODO: Send notification to community admin

    return res.status(201).json({
      success: true,
      data: result.rows[0],
      message: 'Meeting booked successfully',
    });
  } catch (error: any) {
    if (error.code === '23505') {
      return res.status(400).json({ error: 'This time slot is already booked' });
    }
    console.error('Book meeting error:', error);
    return res.status(500).json({ error: 'Failed to book meeting' });
  }
});

// Get sponsor's meetings
router.get('/', authenticate, requireRole('sponsor'), requireApproval, async (req: AuthRequest, res: Response) => {
  try {
    const sponsor_id = req.user?.id;
    const { status, date } = req.query;

    let query = `
      SELECT m.*, 
             u.full_name as admin_name,
             c.name as community_name
      FROM meetings m
      LEFT JOIN users u ON m.community_admin_id = u.id
      LEFT JOIN communities c ON m.community_id = c.id
      WHERE m.sponsor_id = $1
    `;
    const params: any[] = [sponsor_id];
    let paramIndex = 2;

    if (status && status !== 'all') {
      query += ` AND m.status = $${paramIndex}`;
      params.push(status);
      paramIndex++;
    }

    if (date) {
      query += ` AND m.meeting_date = $${paramIndex}`;
      params.push(date);
      paramIndex++;
    }

    query += ' ORDER BY m.meeting_date DESC, m.start_time DESC';

    const result = await db.query(query, params);

    return res.json({
      success: true,
      data: result.rows,
    });
  } catch (error) {
    console.error('Get meetings error:', error);
    return res.status(500).json({ error: 'Failed to fetch meetings' });
  }
});

// Cancel meeting (sponsor)
router.put('/:id/cancel', authenticate, requireRole('sponsor'), requireApproval, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const sponsor_id = req.user?.id;

    const result = await db.query(
      `UPDATE meetings 
       SET status = 'cancelled', updated_at = CURRENT_TIMESTAMP 
       WHERE id = $1 AND sponsor_id = $2 
       RETURNING *`,
      [id, sponsor_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Meeting not found or access denied' });
    }

    // TODO: Send notification to community admin

    return res.json({
      success: true,
      data: result.rows[0],
      message: 'Meeting cancelled successfully',
    });
  } catch (error) {
    console.error('Cancel meeting error:', error);
    return res.status(500).json({ error: 'Failed to cancel meeting' });
  }
});

// Get available time slots for a specific admin on a specific date
router.get('/availability/:adminId/:date', authenticate, requireRole('sponsor'), async (req: AuthRequest, res: Response) => {
  try {
    const { adminId, date } = req.params;

    // TODO: Get admin's availability settings from a settings table
    // For now, using default business hours: 9 AM - 5 PM, 30-minute slots

    const businessStart = '09:00:00';
    const businessEnd = '17:00:00';
    const slotDuration = 30; // minutes

    // Get booked meetings for this admin on this date
    const bookedResult = await db.query(
      `SELECT start_time, end_time 
       FROM meetings 
       WHERE community_admin_id = $1 
       AND meeting_date = $2 
       AND status != 'cancelled'
       ORDER BY start_time`,
      [adminId, date]
    );

    const bookedSlots = bookedResult.rows;

    // Generate all possible time slots
    const slots: any[] = [];
    let currentTime = businessStart;

    while (currentTime < businessEnd) {
      const [hours, minutes] = currentTime.split(':').map(Number);
      const endMinutes = minutes + slotDuration;
      const endHours = hours + Math.floor(endMinutes / 60);
      const endTime = `${String(endHours).padStart(2, '0')}:${String(endMinutes % 60).padStart(2, '0')}:00`;

      // Check if slot is available
      const isBooked = bookedSlots.some(booked => {
        return currentTime < booked.end_time && endTime > booked.start_time;
      });

      slots.push({
        start_time: currentTime,
        end_time: endTime,
        available: !isBooked,
      });

      currentTime = endTime;
    }

    return res.json({
      success: true,
      data: slots,
    });
  } catch (error) {
    console.error('Get availability error:', error);
    return res.status(500).json({ error: 'Failed to fetch availability' });
  }
});

// ===== COMMUNITY ADMIN ROUTES =====

// Get booked meetings (admin view)
router.get('/booked', authenticate, requireRole('community_admin'), requireApproval, async (req: AuthRequest, res: Response) => {
  try {
    const admin_id = req.user?.id;
    const { status, date } = req.query;

    let query = `
      SELECT m.*,
             u.full_name as sponsor_name,
             s.company_name,
             c.name as community_name
      FROM meetings m
      LEFT JOIN users u ON m.sponsor_id = u.id
      LEFT JOIN sponsors s ON m.sponsor_id = s.user_id
      LEFT JOIN communities c ON m.community_id = c.id
      WHERE m.community_admin_id = $1
    `;
    const params: any[] = [admin_id];
    let paramIndex = 2;

    if (status && status !== 'all') {
      query += ` AND m.status = $${paramIndex}`;
      params.push(status);
      paramIndex++;
    }

    if (date) {
      query += ` AND m.meeting_date = $${paramIndex}`;
      params.push(date);
      paramIndex++;
    }

    query += ' ORDER BY m.meeting_date ASC, m.start_time ASC';

    const result = await db.query(query, params);

    return res.json({
      success: true,
      data: result.rows,
    });
  } catch (error) {
    console.error('Get booked meetings error:', error);
    return res.status(500).json({ error: 'Failed to fetch meetings' });
  }
});

// Confirm meeting (admin)
router.put('/:id/confirm', authenticate, requireRole('community_admin'), requireApproval, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { meet_link } = req.body;
    const admin_id = req.user?.id;

    const result = await db.query(
      `UPDATE meetings 
       SET status = 'confirmed', meet_link = $1, updated_at = CURRENT_TIMESTAMP 
       WHERE id = $2 AND community_admin_id = $3 
       RETURNING *`,
      [meet_link || null, id, admin_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Meeting not found or access denied' });
    }

    // TODO: Send notification to sponsor

    return res.json({
      success: true,
      data: result.rows[0],
      message: 'Meeting confirmed successfully',
    });
  } catch (error) {
    console.error('Confirm meeting error:', error);
    return res.status(500).json({ error: 'Failed to confirm meeting' });
  }
});

// Set availability settings (admin) - TODO: Create availability_settings table
router.put('/settings', authenticate, requireRole('community_admin'), requireApproval, async (req: AuthRequest, res: Response) => {
  try {
    // TODO: Implement availability settings storage
    // For now, just return success
    return res.json({
      success: true,
      message: 'Availability settings updated (feature coming soon)',
    });
  } catch (error) {
    console.error('Set availability error:', error);
    return res.status(500).json({ error: 'Failed to update settings' });
  }
});

// Get availability settings (admin)
router.get('/settings', authenticate, requireRole('community_admin'), requireApproval, async (req: AuthRequest, res: Response) => {
  try {
    // TODO: Fetch from availability_settings table
    // For now, return default settings
    return res.json({
      success: true,
      data: {
        monday: { start: '09:00', end: '17:00' },
        tuesday: { start: '09:00', end: '17:00' },
        wednesday: { start: '09:00', end: '17:00' },
        thursday: { start: '09:00', end: '17:00' },
        friday: { start: '09:00', end: '17:00' },
        saturday: null,
        sunday: null,
        meeting_duration: 30,
        buffer_time: 15,
      },
    });
  } catch (error) {
    console.error('Get settings error:', error);
    return res.status(500).json({ error: 'Failed to fetch settings' });
  }
});

// ===== SHARED ROUTES =====

// Get meeting by ID
router.get('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const result = await db.query(`
      SELECT m.*,
             u1.full_name as sponsor_name,
             u2.full_name as admin_name,
             c.name as community_name,
             s.company_name
      FROM meetings m
      LEFT JOIN users u1 ON m.sponsor_id = u1.id
      LEFT JOIN users u2 ON m.community_admin_id = u2.id
      LEFT JOIN communities c ON m.community_id = c.id
      LEFT JOIN sponsors s ON m.sponsor_id = s.user_id
      WHERE m.id = $1
    `, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Meeting not found' });
    }

    const meeting = result.rows[0];

    // Check access
    const isSponsor = req.user?.id === meeting.sponsor_id;
    const isAdmin = req.user?.id === meeting.community_admin_id;
    const isPlatformAdmin = req.user?.isAdmin;

    if (!isSponsor && !isAdmin && !isPlatformAdmin) {
      return res.status(403).json({ error: 'Access denied' });
    }

    return res.json({
      success: true,
      data: meeting,
    });
  } catch (error) {
    console.error('Get meeting error:', error);
    return res.status(500).json({ error: 'Failed to fetch meeting' });
  }
});

export default router;