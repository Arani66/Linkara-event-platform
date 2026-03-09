import { Router, Response } from 'express';
import db from '../db';
import { authenticate, AuthRequest } from '../middleware/auth';
import { requireRole, requireApproval } from '../middleware/roleCheck';

const router = Router();

type AvailabilityItem = {
  dayOfWeek: number;
  isActive: boolean;
  startTime: string;
  endTime: string;
};

const normalizeTime = (value?: string): string => {
  if (!value) return '09:00';
  return value.length >= 5 ? value.slice(0, 5) : value;
};

const ensureMeetingSettingsSchema = async () => {
  await db.query(`CREATE EXTENSION IF NOT EXISTS pgcrypto`);
  await db.query(`ALTER TABLE communities ADD COLUMN IF NOT EXISTS primary_admin_id INTEGER`);
  await db.query(`ALTER TABLE communities ADD COLUMN IF NOT EXISTS default_meeting_link TEXT`);
  await db.query(`
    UPDATE communities
    SET primary_admin_id = admin_id
    WHERE primary_admin_id IS NULL AND admin_id IS NOT NULL
  `);

  await db.query(`
    CREATE TABLE IF NOT EXISTS admin_availability_rules (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      admin_id INTEGER NOT NULL,
      community_id INTEGER NOT NULL,
      day_of_week INTEGER NOT NULL CHECK (day_of_week BETWEEN 0 AND 6),
      start_time TIME NOT NULL,
      end_time TIME NOT NULL,
      slot_size_minutes INTEGER NOT NULL DEFAULT 30,
      is_active BOOLEAN NOT NULL DEFAULT true,
      created_at TIMESTAMPTZ DEFAULT now()
    )
  `);

  await db.query(`
    CREATE INDEX IF NOT EXISTS idx_admin_availability_rules_admin_community_day
    ON admin_availability_rules(admin_id, community_id, day_of_week)
  `);

  await db.query(`
    CREATE UNIQUE INDEX IF NOT EXISTS ux_admin_availability_rules_admin_community_day
    ON admin_availability_rules(admin_id, community_id, day_of_week)
  `);
};

const resolveCommunityId = async (userId: number, directCommunityId?: number): Promise<number | null> => {
  if (directCommunityId) return directCommunityId;

  const communityResult = await db.query(
    'SELECT id FROM communities WHERE COALESCE(primary_admin_id, admin_id) = $1 ORDER BY id ASC LIMIT 1',
    [userId]
  );

  return communityResult.rows[0]?.id || null;
};

router.get('/meeting-settings', authenticate, requireRole('community_admin'), requireApproval, async (req: AuthRequest, res: Response) => {
  try {
    await ensureMeetingSettingsSchema();

    const adminId = req.user?.id;
    if (!adminId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const communityId = await resolveCommunityId(adminId, req.user?.community_id);
    if (!communityId) {
      return res.status(400).json({ error: 'Community not found for this admin account' });
    }

    const communityResult = await db.query(
      'SELECT default_meeting_link FROM communities WHERE id = $1',
      [communityId]
    );

    const rulesResult = await db.query(
      `SELECT day_of_week, is_active, start_time, end_time, slot_size_minutes
       FROM admin_availability_rules
       WHERE admin_id = $1 AND community_id = $2
       ORDER BY day_of_week ASC`,
      [adminId, communityId]
    );

    const availabilityByDay = new Map<number, any>();
    for (const row of rulesResult.rows) {
      availabilityByDay.set(row.day_of_week, {
        dayOfWeek: row.day_of_week,
        isActive: row.is_active,
        startTime: normalizeTime(row.start_time),
        endTime: normalizeTime(row.end_time),
      });
    }

    const availability: AvailabilityItem[] = Array.from({ length: 7 }, (_, day) => {
      const existing = availabilityByDay.get(day);
      if (existing) return existing;
      return {
        dayOfWeek: day,
        isActive: false,
        startTime: '09:00',
        endTime: '17:00',
      };
    });

    const slotSizeMinutes = rulesResult.rows[0]?.slot_size_minutes || 30;

    return res.json({
      success: true,
      data: {
        defaultMeetingLink: communityResult.rows[0]?.default_meeting_link || null,
        slotSizeMinutes,
        availability,
      }
    });
  } catch (error) {
    console.error('Get meeting settings error:', error);
    return res.status(500).json({ error: 'Failed to fetch meeting settings' });
  }
});

router.post('/meeting-settings', authenticate, requireRole('community_admin'), requireApproval, async (req: AuthRequest, res: Response) => {
  const client = await db.pool.connect();
  try {
    await ensureMeetingSettingsSchema();

    const adminId = req.user?.id;
    if (!adminId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const communityId = await resolveCommunityId(adminId, req.user?.community_id);
    if (!communityId) {
      return res.status(400).json({ error: 'Community not found for this admin account' });
    }

    const {
      defaultMeetingLink,
      slotSizeMinutes = 30,
      availability = [],
    }: {
      defaultMeetingLink?: string | null;
      slotSizeMinutes?: number;
      availability?: AvailabilityItem[];
    } = req.body || {};

    const normalizedLink = (defaultMeetingLink || '').trim();
    if (normalizedLink && !/^https?:\/\//i.test(normalizedLink)) {
      return res.status(400).json({ error: 'Meeting link must start with http:// or https://' });
    }

    const safeSlotSize = [15, 30, 45, 60].includes(Number(slotSizeMinutes))
      ? Number(slotSizeMinutes)
      : 30;

    if (!Array.isArray(availability) || availability.length !== 7) {
      return res.status(400).json({ error: 'Availability must include 7 day entries (Sun-Sat)' });
    }

    for (const item of availability) {
      const day = Number(item.dayOfWeek);
      if (Number.isNaN(day) || day < 0 || day > 6) {
        return res.status(400).json({ error: 'Invalid dayOfWeek in availability payload' });
      }

      if (item.isActive) {
        const start = normalizeTime(item.startTime);
        const end = normalizeTime(item.endTime);
        if (!start || !end || start >= end) {
          return res.status(400).json({ error: `Invalid time range for day ${day}. Start time must be before end time.` });
        }
      }
    }

    await client.query('BEGIN');

    await client.query(
      'UPDATE communities SET default_meeting_link = $1 WHERE id = $2',
      [normalizedLink || null, communityId]
    );

    for (const item of availability) {
      const day = Number(item.dayOfWeek);
      const start = normalizeTime(item.startTime) || '09:00';
      const end = normalizeTime(item.endTime) || '17:00';

      await client.query(
        `INSERT INTO admin_availability_rules
          (admin_id, community_id, day_of_week, start_time, end_time, slot_size_minutes, is_active)
         VALUES ($1, $2, $3, $4::time, $5::time, $6, $7)
         ON CONFLICT (admin_id, community_id, day_of_week)
         DO UPDATE SET
           start_time = EXCLUDED.start_time,
           end_time = EXCLUDED.end_time,
           slot_size_minutes = EXCLUDED.slot_size_minutes,
           is_active = EXCLUDED.is_active`,
        [adminId, communityId, day, start, end, safeSlotSize, !!item.isActive]
      );
    }

    await client.query('COMMIT');

    return res.json({
      success: true,
      message: 'Meeting settings saved successfully',
      data: {
        defaultMeetingLink: normalizedLink || null,
        slotSizeMinutes: safeSlotSize,
      },
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Save meeting settings error:', error);
    return res.status(500).json({ error: 'Failed to save meeting settings' });
  } finally {
    client.release();
  }
});

export default router;
