import { Router, Response } from 'express';
import db from '../db';
import { authenticate, AuthRequest } from '../middleware/auth';
import { upload } from '../middleware/upload';

type VolunteerProfileUpdateBody = {
  full_name?: string;
  club_name?: string;
  interests?: string[];
};

type BookmarkBody = {
  title?: string;
  description?: string;
  event_date?: string;
};

type UserProfileRow = {
  id: number;
  full_name: string | null;
  role: string | null;
  club_name: string | null;
  interests: unknown;
  profile_image_url: string | null;
};

type CountRow = {
  count: string;
};

type BookmarkRow = {
  id: number;
  title: string;
  description: string | null;
  event_date: string | null;
};

const router = Router();

let bookmarksTableReady: Promise<void> | null = null;
let profileColumnReady: Promise<void> | null = null;

const ensureBookmarksTable = async () => {
  if (!bookmarksTableReady) {
    bookmarksTableReady = db
      .query(
        `CREATE TABLE IF NOT EXISTS volunteer_bookmarked_events (
          id SERIAL PRIMARY KEY,
          user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          title TEXT NOT NULL,
          description TEXT,
          event_date DATE,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
          UNIQUE (user_id, title, event_date)
        )`
      )
      .then(() => undefined)
      .catch((error) => {
        bookmarksTableReady = null;
        throw error;
      });
  }
  await bookmarksTableReady;
};

const ensureProfileColumn = async () => {
  if (!profileColumnReady) {
    profileColumnReady = db
      .query('ALTER TABLE users ADD COLUMN IF NOT EXISTS profile_image_url TEXT')
      .then(() => undefined)
      .catch((error) => {
        profileColumnReady = null;
        throw error;
      });
  }

  await profileColumnReady;
};

const normalizeInterests = (interestsValue: unknown): string[] => {
  if (!interestsValue) return [];

  if (Array.isArray(interestsValue)) {
    return interestsValue
      .filter((item): item is string => typeof item === 'string')
      .map((item) => item.trim())
      .filter(Boolean);
  }

  return [];
};

const mapBookmark = (row: BookmarkRow) => ({
  id: row.id,
  title: row.title,
  description: row.description ?? 'Text',
  eventDate: row.event_date,
});

router.get('/me', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    await ensureBookmarksTable();
    await ensureProfileColumn();

    const userResult = await db.query(
      `SELECT id, full_name, role, club_name, interests, profile_image_url
       FROM users
       WHERE id = $1`,
      [req.user.id]
    );

    const user = userResult.rows[0] as UserProfileRow | undefined;
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const communitiesJoinedResult = await db.query(
      `SELECT COUNT(*)::text AS count
       FROM join_requests
       WHERE user_id = $1 AND status = 'approved'`,
      [req.user.id]
    );

    const eventsAttendedResult = await db.query(
      `SELECT COUNT(*)::text AS count
       FROM event_cards
       WHERE user_id = $1 AND is_deleted = false`,
      [req.user.id]
    );

    const bookmarksResult = await db.query(
      `SELECT id, title, description, event_date
       FROM volunteer_bookmarked_events
       WHERE user_id = $1
       ORDER BY event_date DESC NULLS LAST, created_at DESC
       LIMIT 10`,
      [req.user.id]
    );

    const communitiesJoinedCount = parseInt(
      (communitiesJoinedResult.rows[0] as CountRow | undefined)?.count ?? '0',
      10
    );
    const eventsAttendedCount = parseInt(
      (eventsAttendedResult.rows[0] as CountRow | undefined)?.count ?? '0',
      10
    );

    return res.json({
      success: true,
      data: {
        id: user.id,
        fullName: user.full_name ?? 'Volunteer',
        roleLabel: 'Volunteer',
        membershipLabel: user.club_name ?? 'IEEE member',
        eventsAttended: Number.isNaN(eventsAttendedCount) ? 0 : eventsAttendedCount,
        communitiesJoined: Number.isNaN(communitiesJoinedCount) ? 0 : communitiesJoinedCount,
        interests: normalizeInterests(user.interests),
        profileImageUrl: user.profile_image_url,
        bookmarkedEvents: (bookmarksResult.rows as BookmarkRow[]).map(mapBookmark),
      },
    });
  } catch (error) {
    console.error('Failed to load volunteer profile:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

router.put('/me', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { full_name, club_name, interests } = (req.body || {}) as VolunteerProfileUpdateBody;
    const updates: string[] = [];
    const params: unknown[] = [];

    if (typeof full_name === 'string' && full_name.trim().length > 0) {
      params.push(full_name.trim());
      updates.push(`full_name = $${params.length}`);
    }

    if (typeof club_name === 'string' && club_name.trim().length > 0) {
      params.push(club_name.trim());
      updates.push(`club_name = $${params.length}`);
    }

    if (Array.isArray(interests)) {
      const sanitizedInterests = interests
        .filter((item): item is string => typeof item === 'string')
        .map((item) => item.trim())
        .filter(Boolean);
      params.push(JSON.stringify(sanitizedInterests));
      updates.push(`interests = $${params.length}::jsonb`);
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No fields provided for update' });
    }

    params.push(req.user.id);

    const result = await db.query(
      `UPDATE users
       SET ${updates.join(', ')}, updated_at = CURRENT_TIMESTAMP
       WHERE id = $${params.length}
       RETURNING id, full_name, club_name, interests`,
      params
    );

    if (!result.rows[0]) {
      return res.status(404).json({ error: 'User not found' });
    }

    const updated = result.rows[0] as {
      id: number;
      full_name: string | null;
      club_name: string | null;
      interests: unknown;
    };

    return res.json({
      success: true,
      data: {
        id: updated.id,
        fullName: updated.full_name ?? 'Volunteer',
        membershipLabel: updated.club_name ?? 'IEEE member',
        interests: normalizeInterests(updated.interests),
      },
      message: 'Volunteer profile updated successfully',
    });
  } catch (error) {
    console.error('Failed to update volunteer profile:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

router.put('/me/photo', authenticate, upload.single('image'), async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    await ensureProfileColumn();

    if (!req.file) {
      return res.status(400).json({ error: 'Profile image file is required' });
    }

    const imageUrl = `/uploads/profiles/${req.file.filename}`;

    const result = await db.query(
      `UPDATE users
       SET profile_image_url = $1, updated_at = CURRENT_TIMESTAMP
       WHERE id = $2
       RETURNING id, profile_image_url`,
      [imageUrl, req.user.id]
    );

    if (!result.rows[0]) {
      return res.status(404).json({ error: 'User not found' });
    }

    return res.json({
      success: true,
      data: {
        id: result.rows[0].id as number,
        profileImageUrl: result.rows[0].profile_image_url as string,
      },
      message: 'Profile image updated successfully',
    });
  } catch (error) {
    console.error('Failed to update volunteer profile photo:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

router.post('/bookmarks', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    await ensureBookmarksTable();

    const { title, description, event_date } = (req.body || {}) as BookmarkBody;
    if (!title || !title.trim()) {
      return res.status(400).json({ error: 'Bookmark title is required' });
    }

    const insertResult = await db.query(
      `INSERT INTO volunteer_bookmarked_events (user_id, title, description, event_date)
       VALUES ($1, $2, $3, $4)
       RETURNING id, title, description, event_date`,
      [req.user.id, title.trim(), description ?? null, event_date ?? null]
    );

    return res.status(201).json({
      success: true,
      data: mapBookmark(insertResult.rows[0] as BookmarkRow),
      message: 'Bookmarked event added successfully',
    });
  } catch (error) {
    console.error('Failed to add bookmarked event:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

router.delete('/bookmarks/:bookmarkId', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    await ensureBookmarksTable();

    const bookmarkId = Number(req.params.bookmarkId);
    if (!Number.isInteger(bookmarkId) || bookmarkId <= 0) {
      return res.status(400).json({ error: 'Invalid bookmark id' });
    }

    const deleteResult = await db.query(
      `DELETE FROM volunteer_bookmarked_events
       WHERE id = $1 AND user_id = $2
       RETURNING id`,
      [bookmarkId, req.user.id]
    );

    if (!deleteResult.rows[0]) {
      return res.status(404).json({ error: 'Bookmark not found' });
    }

    return res.json({ success: true, message: 'Bookmark removed successfully' });
  } catch (error) {
    console.error('Failed to remove bookmarked event:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;