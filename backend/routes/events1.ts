import express from "express";
import { upload } from '../config/cloudinary';
import pool from "../db";
import { authenticate, AuthRequest } from "../middleware/auth";
const router = express.Router();

// GET: Suggested events via collaborative filtering
router.get("/suggested", authenticate, async (req: AuthRequest, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: "Unauthorized" });

    const userResult = await pool.query(
      `SELECT interests FROM users WHERE id = $1`,
      [userId]
    );
    const userInterests: string[] = userResult.rows[0]?.interests || [];

    if (userInterests.length === 0) {
      const fallback = await pool.query(
        `SELECT e.id, e.heading, e.event_date, e.event_time,
                e.location, e.access_type, e.category, e.description,
                e.image_urls, e.community_id, e.created_at,
                e.field_name, e.field_link,
                c.name as community_name
         FROM events1 e
         LEFT JOIN communities c ON e.community_id = c.id
         WHERE e.access_type = 'Public'
         ORDER BY e.event_date ASC
         LIMIT 10`
      );
      return res.json({ success: true, data: fallback.rows });
    }

    const similarUsersResult = await pool.query(
      `SELECT id FROM users
       WHERE id != $1
       AND interests::jsonb ?| $2::text[]`,
      [userId, userInterests]
    );
    const similarUserIds = similarUsersResult.rows.map((r: any) => r.id);

    let suggestedEvents: any[] = [];

    if (similarUserIds.length > 0) {
      const result = await pool.query(
        `SELECT DISTINCT e.id, e.heading, e.event_date, e.event_time,
                e.location, e.access_type, e.category, e.description,
                e.image_urls, e.community_id, e.created_at,
                e.field_name, e.field_link,
                c.name as community_name,
                COUNT(er.user_id) as registration_count
         FROM events1 e
         LEFT JOIN communities c ON e.community_id = c.id
         INNER JOIN event_registrations er ON e.id = er.event_id
         WHERE er.user_id = ANY($1::int[])
           AND e.access_type = 'Public'
         GROUP BY e.id, c.name
         ORDER BY registration_count DESC, e.event_date ASC
         LIMIT 10`,
        [similarUserIds]
      );
      suggestedEvents = result.rows;
    }

    if (suggestedEvents.length < 5) {
      const excludeIds = suggestedEvents.length > 0
        ? suggestedEvents.map((e) => e.id)
        : [0];

      const fallback = await pool.query(
        `SELECT e.id, e.heading, e.event_date, e.event_time,
                e.location, e.access_type, e.category, e.description,
                e.image_urls, e.community_id, e.created_at,
                e.field_name, e.field_link,
                c.name as community_name
         FROM events1 e
         LEFT JOIN communities c ON e.community_id = c.id
         WHERE e.access_type = 'Public'
           AND e.id != ALL($1::int[])
           AND e.category = ANY($2::text[])
         ORDER BY e.event_date ASC
         LIMIT $3`,
        [excludeIds, userInterests, 10 - suggestedEvents.length]
      );
      suggestedEvents = [...suggestedEvents, ...fallback.rows];
    }

    res.json({ success: true, data: suggestedEvents });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch suggested events" });
  }
});

// GET: All events across all communities (main admin only)
router.get('/admin/all', authenticate, async (req: AuthRequest, res) => {
  try {
    if (!req.user?.isAdmin) {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const result = await pool.query(
      `SELECT e.id, e.heading, e.event_date, e.event_time,
              e.location, e.access_type, e.category, e.description,
              e.image_urls, e.document_urls, e.community_id, e.created_at,
              e.field_name, e.field_link,
              c.name as community_name
       FROM events1 e
       LEFT JOIN communities c ON e.community_id = c.id
       ORDER BY e.event_date DESC, e.event_time DESC NULLS LAST, e.created_at DESC`
    );

    return res.json({ success: true, data: result.rows });
  } catch (err) {
    console.error('Failed to fetch admin events:', err);
    return res.status(500).json({ error: 'Failed to fetch events' });
  }
});

router.post(
  "/",
  authenticate,
  upload.fields([
    { name: "image" },
    { name: "documents" }
  ]),
  async (req: AuthRequest, res) => {
    try {
      const {
        heading, event_date, event_time, location, access_type,
        category, description, field_name, field_link, community_id
      } = req.body;

      const images = (req.files as any)?.image?.map((f: any) => f.path) || [];
      const docs = (req.files as any)?.documents?.map((f: any) => f.path) || [];
      const userId = req.user?.id;

      const result = await pool.query(
        `INSERT INTO events1 
        (heading, event_date, event_time, location, access_type, category, description, field_name, field_link, image_urls, document_urls, community_id, created_by) 
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13) RETURNING *`,
        [heading, event_date, event_time || null, location, access_type, category, description, field_name || null, field_link || null, images, docs, community_id, userId]
      );

      res.json(result.rows[0]);
    } catch (err) {
      console.error(err);
      res.status(500).send("Server error");
    }
  }
);

router.put("/:id", authenticate, upload.fields([
  { name: "image" },
  { name: "documents" }
]), async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const { heading, event_date, event_time, location, access_type, category, description, field_name, field_link } = req.body;

    const images = (req.files as any)?.image?.map((f: any) => f.path) || [];
    const docs = (req.files as any)?.documents?.map((f: any) => f.path) || [];

    const result = await pool.query(
      `UPDATE events1 
       SET heading = $1, event_date = $2, event_time = $3,
           location = $4, access_type = $5, category = $6,
           description = $7, field_name = $8, field_link = $9,
           image_urls = CASE WHEN $10::text[] <> '{}' THEN $10 ELSE image_urls END,
           document_urls = CASE WHEN $11::text[] <> '{}' THEN $11 ELSE document_urls END
       WHERE id = $12
       RETURNING *`,
      [heading, event_date, event_time || null, location, access_type, category, description, field_name || null, field_link || null, images, docs, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Event not found" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
});

router.delete("/:id", authenticate, async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      "DELETE FROM events1 WHERE id = $1 RETURNING *",
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Event not found" });
    }

    res.json({ message: "Event deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
});

router.post("/:id/register", authenticate, async (req: AuthRequest, res) => {
  try {
    const userId = req.user?.id;
    const eventId = parseInt(req.params.id);
    if (!userId) return res.status(401).json({ error: "Unauthorized" });

    const existing = await pool.query(
      `SELECT id FROM event_registrations WHERE user_id = $1 AND event_id = $2`,
      [userId, eventId]
    );
    if (existing.rows.length > 0) {
      return res.status(409).json({ error: "Already registered for this event" });
    }

    await pool.query(
      `INSERT INTO event_registrations (user_id, event_id) VALUES ($1, $2)`,
      [userId, eventId]
    );

    res.status(201).json({ success: true, message: "Registered successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to register for event" });
  }
});

router.delete("/:id/register", authenticate, async (req: AuthRequest, res) => {
  try {
    const userId = req.user?.id;
    const eventId = parseInt(req.params.id);
    if (!userId) return res.status(401).json({ error: "Unauthorized" });

    await pool.query(
      `DELETE FROM event_registrations WHERE user_id = $1 AND event_id = $2`,
      [userId, eventId]
    );

    res.json({ success: true, message: "Unregistered successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to unregister from event" });
  }
});

// ✅ GET /month - Returns own community events + other communities' public events
router.get('/month', authenticate, async (req: AuthRequest, res) => {
  try {
    const { year, month } = req.query;
    const userId = req.user?.id;
    const communityId = req.user?.community_id || (req.user as any)?.communityId;

    if (!year || !month) return res.status(400).json({ error: 'Year and month required' });

    const result = await pool.query(
      `SELECT
         e.id,
         e.heading as "eventName",
         e.description,
         TO_CHAR(e.event_date, 'YYYY-MM-DD') as "eventDate",
         e.event_time as "eventTime",
         e.access_type,
         e.location,
         e.community_id,
         e.created_by,
         u.full_name as creator_name,
         c.name as community_name,
         (e.community_id = $1) AS is_own_event
       FROM events1 e
       LEFT JOIN users u ON e.created_by = u.id
       LEFT JOIN communities c ON e.community_id = c.id
       WHERE (
         -- ✅ Own community: show all events
         e.community_id = $1
         OR
         -- ✅ Other communities: show only public events
         (e.community_id != $1 AND e.access_type = 'Public')
       )
       AND EXTRACT(YEAR FROM e.event_date) = $2
       AND EXTRACT(MONTH FROM e.event_date) = $3
       ORDER BY e.event_date ASC, e.event_time ASC`,
      [communityId, year, month]
    );

    const dates = [...new Set(result.rows.map((r: any) => r.eventDate))];

    return res.json({
      success: true,
      data: {
        highlighted_dates: dates,
        events: result.rows,
      }
    });
  } catch (error) {
    console.error('Events/month error:', error);
    return res.status(500).json({ error: 'Failed' });
  }
});

// ✅ GET /date - Returns own community events + other communities' public events for a specific date
router.get('/date', authenticate, async (req: AuthRequest, res) => {
  try {
    const { date } = req.query;
    const userId = req.user?.id;
    const communityId = req.user?.community_id || (req.user as any)?.communityId;

    if (!date) return res.status(400).json({ error: 'Date required' });

    const result = await pool.query(
      `SELECT
         e.id,
         e.heading as "eventName",
         e.description,
         TO_CHAR(e.event_date, 'YYYY-MM-DD') as "eventDate",
         e.event_time as "eventTime",
         e.access_type,
         e.location,
         e.community_id,
         e.created_by,
         u.full_name as creator_name,
         c.name as community_name,
         (e.community_id = $1) AS is_own_event
       FROM events1 e
       LEFT JOIN users u ON e.created_by = u.id
       LEFT JOIN communities c ON e.community_id = c.id
       WHERE (
         -- ✅ Own community: show all events
         e.community_id = $1
         OR
         -- ✅ Other communities: show only public events
         (e.community_id != $1 AND e.access_type = 'Public')
       )
       AND e.event_date = $2
       ORDER BY e.event_time ASC`,
      [communityId, date]
    );

    return res.json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    console.error('Events/date error:', error);
    return res.status(500).json({ error: 'Failed' });
  }
});

export default router;