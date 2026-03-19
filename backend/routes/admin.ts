import { Router, Request, Response } from "express";
import db from "../db";
import jwt from "jsonwebtoken";
import { sendApprovalEmail, sendRejectionEmail, sendSuspensionEmail } from "../email";
import { upload } from "../middleware/upload";
import { upsertSponsorFromRegistration } from '../services/sponsorProfile.service';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || "dev_secret_change_me";

function tierFromAmount(amount: number): 'bronze' | 'silver' | 'gold' | 'platinum' {
  if (amount >= 20_000_000) return 'platinum';
  if (amount >= 5_000_000) return 'gold';
  if (amount >= 1_000_000) return 'silver';
  return 'bronze';
}

// Auto-migrate: ensure logo_url column exists
db.query("ALTER TABLE sponsors ADD COLUMN IF NOT EXISTS logo_url TEXT").catch(() => {});
// Auto-migrate: keep approval_requests compatible with newer signup payloads
db.query("ALTER TABLE approval_requests ADD COLUMN IF NOT EXISTS company_website TEXT").catch(() => {});
db.query("ALTER TABLE approval_requests ADD COLUMN IF NOT EXISTS vision_mission TEXT").catch(() => {});
db.query("ALTER TABLE approval_requests ADD COLUMN IF NOT EXISTS proof_document_url TEXT").catch(() => {});
db.query("ALTER TABLE approval_requests ADD COLUMN IF NOT EXISTS psychographic JSONB").catch(() => {});
db.query("ALTER TABLE approval_requests ADD COLUMN IF NOT EXISTS interests JSONB").catch(() => {});
db.query("ALTER TABLE communities ADD COLUMN IF NOT EXISTS monitoring_status TEXT CHECK (monitoring_status IN ('monitored', 'good'))").catch(() => {});

// Middleware to verify admin
async function verifyAdmin(req: Request, res: Response, next: Function) {
  const authHeader = req.headers.authorization;
  console.log('[AUTH] verifyAdmin called:', {
    hasAuthHeader: !!authHeader,
    timestamp: new Date().toISOString()
  });

  if (!authHeader) {
    console.log('[AUTH] No authorization header');
    return res.status(401).json({ error: "No token provided" });
  }

  const token = authHeader.split(" ")[1];
  console.log('[AUTH] Token present:', !!token);

  if (!token) {
    console.log('[AUTH] No token in header');
    return res.status(401).json({ error: "No token provided" });
  }

  try {
    console.log('[AUTH] Verifying token with secret...');
    const decoded = jwt.verify(token, JWT_SECRET) as {
      userId: number;
      email: string;
    };
    console.log('[AUTH] Token verified, userId:', decoded.userId);

    const result = await db.query("SELECT is_admin FROM users WHERE id = $1", [
      decoded.userId,
    ]);
    const user = result.rows[0];

    console.log('[AUTH] User found:', !!user, 'is_admin:', user?.is_admin);

    if (!user || !user.is_admin) {
      console.log('[AUTH] Admin access denied');
      return res.status(403).json({ error: "Admin access required" });
    }

    req.body._adminId = decoded.userId;
    console.log('[AUTH] Admin verification successful');
    next();
  } catch (err) {
    console.error('[AUTH] Token verification error:', (err as any).message);
    return res.status(401).json({ error: "Invalid token" });
  }
}

// ============================================================
// APPROVAL REQUESTS
// ============================================================

// Get all pending approval requests
// NOTE: export route is defined BEFORE the :id routes so Express
// doesn't accidentally match "export" as an :id param.
router.get(
  "/approval-requests/export/csv",
  verifyAdmin,
  async (req: Request, res: Response) => {
    try {
      const result = await db.query(
        `SELECT 
        COALESCE(NULLIF(to_jsonb(u)->>'full_name', ''), NULLIF(to_jsonb(u)->>'first_name', ''), split_part(u.email, '@', 1)) AS first_name,
        u.email,
        ar.requested_role, 
        ar.company_name, 
        ar.club_name, 
        ar.status, 
        ar.created_at
      FROM approval_requests ar
      JOIN users u ON ar.user_id = u.id
      ORDER BY ar.created_at DESC`,
      );

      const rows = result.rows;
      const csv = [
        ["Name", "Email", "Role", "Company", "Club", "Status", "Date"].join(
          ",",
        ),
        ...rows.map((row) =>
          [
            row.first_name || "N/A",
            row.email,
            row.requested_role,
            row.company_name || "N/A",
            row.club_name || "N/A",
            row.status,
            new Date(row.created_at).toLocaleDateString(),
          ]
            .map((val) => `"${val}"`)
            .join(","),
        ),
      ].join("\n");

      res.setHeader("Content-Type", "text/csv");
      res.setHeader(
        "Content-Disposition",
        'attachment; filename="approvals.csv"',
      );
      return res.send(csv);
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: "Internal server error" });
    }
  },
);

router.get(
  "/approval-requests",
  verifyAdmin,
  async (req: Request, res: Response) => {
    try {
      const result = await db.query(
        `SELECT 
        ar.id, 
        ar.user_id, 
        ar.requested_role, 
        ar.company_name, 
        ar.company_website,
        ar.vision_mission,
        ar.club_name, 
        ar.proof_of_community, 
        ar.proof_document_url,
        ar.psychographic,
        ar.interests,
        ar.status, 
        ar.created_at,
        u.email,
        COALESCE(NULLIF(to_jsonb(u)->>'full_name', ''), NULLIF(to_jsonb(u)->>'first_name', ''), split_part(u.email, '@', 1)) AS first_name
      FROM approval_requests ar
      JOIN users u ON ar.user_id = u.id
      WHERE ar.status = 'pending'
      ORDER BY ar.created_at DESC`,
      );
      return res.json({ requests: result.rows });
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: "Internal server error" });
    }
  },
);

// Approve a request
router.post(
  "/approval-requests/:id/approve",
  verifyAdmin,
  async (req: Request, res: Response) => {
    const requestId = parseInt(req.params.id);
    const adminId = req.body._adminId;

    try {
      // Get the approval request
      const requestResult = await db.query(
        "SELECT * FROM approval_requests WHERE id = $1 AND status = $2",
        [requestId, "pending"],
      );

      if (requestResult.rows.length === 0) {
        return res
          .status(404)
          .json({ error: "Request not found or already processed" });
      }

      const request = requestResult.rows[0];

      // Get user details for email
      const userResult = await db.query(
        "SELECT email, COALESCE(NULLIF(to_jsonb(users)->>'full_name', ''), NULLIF(to_jsonb(users)->>'first_name', ''), split_part(email, '@', 1)) AS first_name FROM users WHERE id = $1",
        [request.user_id],
      );
      const user = userResult.rows[0];

      // Update user with approved role
      await db.query(
        `UPDATE users 
       SET role = $1, 
           is_approved = true,
           company_name = $2,
           club_name = $3
       WHERE id = $4`,
        [
          request.requested_role,
          request.company_name,
          request.club_name,
          request.user_id,
        ],
      );

      // Update approval request status
      await db.query(
        `UPDATE approval_requests 
       SET status = 'approved', 
           reviewed_at = NOW(), 
           reviewed_by = $1 
       WHERE id = $2`,
        [adminId, requestId],
      );

      if (request.requested_role === 'sponsor') {
        await upsertSponsorFromRegistration(request.user_id, {
          companyName: request.company_name || null,
          website: request.company_website || null,
          description: request.vision_mission || null,
          contactEmail: user.email,
          interests: request.interests,
        });
      }

      // ============================================================
      // NEW: If the approved role is community_admin, auto-create
      // their community channel in the communities table.
      // This is the moment the community is born.
      // ============================================================
      if (request.requested_role === "community_admin" && request.club_name) {
        // Only create community if one doesn't already exist for this admin
        const existingCommunity = await db.query(
          'SELECT id FROM communities WHERE admin_id = $1',
          [request.user_id]
        );
        if (existingCommunity.rows.length === 0) {
          await db.query(
            `INSERT INTO communities (name, admin_id)
           VALUES ($1, $2)`,
            [request.club_name, request.user_id],
          );
        }
      }

      // Send approval email
      await sendApprovalEmail(
        user.email,
        user.first_name,
        request.requested_role,
      );

      return res.json({ message: "Request approved successfully" });
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: "Internal server error" });
    }
  },
);

// Reject a request
router.post(
  "/approval-requests/:id/reject",
  verifyAdmin,
  async (req: Request, res: Response) => {
    const requestId = parseInt(req.params.id);
    const adminId = req.body._adminId;

    try {
      // Get request details before updating
      const requestResult = await db.query(
        "SELECT * FROM approval_requests WHERE id = $1 AND status = $2",
        [requestId, "pending"],
      );

      if (requestResult.rows.length === 0) {
        return res
          .status(404)
          .json({ error: "Request not found or already processed" });
      }

      const request = requestResult.rows[0];

      // Get user details for email
      const userResult = await db.query(
        "SELECT email, COALESCE(NULLIF(to_jsonb(users)->>'full_name', ''), NULLIF(to_jsonb(users)->>'first_name', ''), split_part(email, '@', 1)) AS first_name FROM users WHERE id = $1",
        [request.user_id],
      );
      const user = userResult.rows[0];

      // Update approval request status
      await db.query(
        `UPDATE approval_requests 
       SET status = 'rejected', 
           reviewed_at = NOW(), 
           reviewed_by = $1 
       WHERE id = $2`,
        [adminId, requestId],
      );

      // Delete the rejected user's related data and account so the email can be re-used
      await db.query('DELETE FROM approval_requests WHERE user_id = $1', [request.user_id]);
      await db.query('DELETE FROM sponsors WHERE user_id = $1', [request.user_id]);
      await db.query('DELETE FROM community_members WHERE user_id = $1', [request.user_id]);
      await db.query('DELETE FROM communities WHERE admin_id = $1', [request.user_id]);
      await db.query('DELETE FROM users WHERE id = $1', [request.user_id]);

      // Send rejection email
      await sendRejectionEmail(
        user.email,
        user.first_name,
        request.requested_role,
      );

      return res.json({ message: "Request rejected successfully" });
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: "Internal server error" });
    }
  },
);

// ============================================================
// SETTINGS
// ============================================================

// Get admin settings
router.get("/settings", verifyAdmin, async (req: Request, res: Response) => {
  try {
    const adminId = req.body._adminId;
    const result = await db.query(
      "SELECT id, email, COALESCE(NULLIF(to_jsonb(users)->>'full_name', ''), NULLIF(to_jsonb(users)->>'first_name', ''), split_part(email, '@', 1)) AS first_name FROM users WHERE id = $1 AND is_admin = true",
      [adminId],
    );
    const admin = result.rows[0];

    if (!admin) return res.status(404).json({ error: "Admin not found" });

    return res.json({
      settings: {
        adminId: admin.id,
        email: admin.email,
        name: admin.first_name,
        notifications: true,
        emailNotifications: true,
        darkMode: false,
      },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// Update admin settings
router.post("/settings", verifyAdmin, async (req: Request, res: Response) => {
  try {
    const adminId = req.body._adminId;
    const { notifications, emailNotifications, darkMode } = req.body;

    // In a real app, you'd save these to a settings table
    // For now, just return success
    return res.json({
      message: "Settings updated successfully",
      settings: {
        notifications,
        emailNotifications,
        darkMode,
      },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// ============================================================
// HELP
// ============================================================

// Get help & FAQs
router.get("/help", verifyAdmin, async (req: Request, res: Response) => {
  try {
    const helpContent = {
      faqs: [
        {
          id: 1,
          question: "How do I approve a sponsor request?",
          answer:
            "Click the Approve button on the approval request card. The sponsor will receive an email confirmation.",
        },
        {
          id: 2,
          question: "How do I manage events?",
          answer:
            "Go to the Events tab to view, edit, or delete events. Click Create to add a new event.",
        },
        {
          id: 3,
          question: "How do I export approval records?",
          answer:
            "Use the settings menu to export approvals as CSV for record keeping.",
        },
        {
          id: 4,
          question: "How do I contact support?",
          answer: "Email support@linkara.com or use the in-app chat feature.",
        },
      ],
      contactEmail: "support@linkara.com",
      documentationUrl: "https://docs.linkara.com/admin",
    };

    return res.json(helpContent);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// ============================================================
// COMMUNITIES
// ============================================================

// Get communities for admin
router.get("/communities", verifyAdmin, async (req: Request, res: Response) => {
  try {
    // Get all communities from the communities table
    const result = await db.query(
      `SELECT 
        c.id, 
        c.name, 
        c.description, 
        c.logo_url, 
        c.monitoring_status,
        c.admin_id,
        c.member_count,
        c.created_at,
        u.email as admin_email,
        u.full_name as admin_name
       FROM communities c
       LEFT JOIN users u ON c.admin_id = u.id
       ORDER BY c.created_at ASC`,
    );

    const communities = result.rows.map(row => ({
      id: row.id,
      name: row.name,
      description: row.description,
      institution: 'Informatics Institute of Technology', // You can add this field to communities table if needed
      logo: row.logo_url,
      monitoringStatus: row.monitoring_status,
      adminId: row.admin_id,
      adminEmail: row.admin_email,
      adminName: row.admin_name,
      memberCount: row.member_count,
      createdAt: row.created_at,
    }));

    return res.json({
      communities,
      total: communities.length,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to fetch communities" });
  }
});

// Update a community monitoring status
router.patch('/communities/:id/status', verifyAdmin, async (req: Request, res: Response) => {
  try {
    const communityId = parseInt(req.params.id, 10);
    const { status } = req.body as { status?: string };

    if (!Number.isFinite(communityId)) {
      return res.status(400).json({ error: 'Invalid community id' });
    }

    if (status !== 'monitored' && status !== 'good') {
      return res.status(400).json({ error: "Status must be 'monitored' or 'good'" });
    }

    const result = await db.query(
      `UPDATE communities
       SET monitoring_status = $1,
           updated_at = NOW()
       WHERE id = $2
       RETURNING id, name, monitoring_status`,
      [status, communityId],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Community not found' });
    }

    return res.json({
      success: true,
      community: {
        id: result.rows[0].id,
        name: result.rows[0].name,
        monitoringStatus: result.rows[0].monitoring_status,
      },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to update community status' });
  }
});

// ============================================================
// SPONSORS MANAGEMENT
// ============================================================

// ✅ PUBLIC: Seed default sponsors if they don't exist
router.post("/sponsors-public/seed", async (req: Request, res: Response) => {
  try {
    // First, remove duplicate sponsors (keep the one with the lowest id for each company_name)
    await db.query(`
      DELETE FROM sponsors
      WHERE id NOT IN (
        SELECT MIN(id) FROM sponsors GROUP BY LOWER(company_name)
      )
    `);

    const defaults = [
      { company_name: 'WS02', total_sponsored_amount: 1800000, events: 32, people_reached: '950K' },
      { company_name: 'Virtusa', total_sponsored_amount: 1800000, events: 32, people_reached: '950K' },
      { company_name: 'HNB Bank', total_sponsored_amount: 1800000, events: 32, people_reached: '950K' },
      { company_name: 'Nolimit', total_sponsored_amount: 450000, events: 12, people_reached: '350K' },
      { company_name: 'Abans', total_sponsored_amount: 450000, events: 12, people_reached: '350K' },
    ];

    let seeded = 0;
    for (const d of defaults) {
      const exists = await db.query('SELECT id FROM sponsors WHERE LOWER(company_name) = LOWER($1)', [d.company_name]);
      if (exists.rows.length === 0) {
        const computedTier = tierFromAmount(Number(d.total_sponsored_amount) || 0);
        await db.query(
          `INSERT INTO sponsors (user_id, company_name, tier, total_sponsored_amount, events, people_reached)
           VALUES (1, $1, $2, $3, $4, $5)`,
          [d.company_name, computedTier, d.total_sponsored_amount, d.events, d.people_reached]
        );
        seeded++;
      }
    }

    return res.json({ success: true, seeded });
  } catch (error) {
    console.error('[SPONSORS_SEED] Error:', (error as any).message);
    return res.status(500).json({ error: 'Failed to seed sponsors' });
  }
});

// ✅ PUBLIC: Create a new sponsor (with optional logo upload)
router.post("/sponsors-public", upload.single('logo'), async (req: Request, res: Response) => {
  try {
    const { company_name, total_sponsored_amount, events, people_reached } = req.body;

    if (!company_name) {
      return res.status(400).json({ error: 'company_name is required' });
    }

    const logo_url = req.file ? `/uploads/logos/${req.file.filename}` : null;

    const normalizedAmount = Number(total_sponsored_amount) || 0;
    const computedTier = tierFromAmount(normalizedAmount);

    const result = await db.query(
      `INSERT INTO sponsors (user_id, company_name, tier, total_sponsored_amount, events, people_reached, logo_url)
       VALUES (1, $1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [
        company_name,
        computedTier,
        normalizedAmount,
        events || 0,
        people_reached || '0',
        logo_url
      ]
    );

    return res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error('[SPONSOR_CREATE] Error:', (error as any).message);
    return res.status(500).json({ error: 'Failed to create sponsor' });
  }
});

// ✅ PUBLIC: Delete a sponsor
router.delete("/sponsors-public/:id", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const result = await db.query('DELETE FROM sponsors WHERE id = $1 RETURNING id', [id]);

    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Sponsor not found' });
    }

    return res.json({ success: true, message: 'Sponsor deleted successfully' });
  } catch (error) {
    console.error('[SPONSOR_DELETE] Error:', (error as any).message);
    return res.status(500).json({ error: 'Failed to delete sponsor' });
  }
});

// ✅ PUBLIC: Get all sponsors (no auth required - for testing)
router.get("/sponsors-public", async (req: Request, res: Response) => {
  try {
    console.log('[SPONSORS_GET_PUBLIC] Request received:', {
      timestamp: new Date().toISOString()
    });

    const result = await db.query(`
      SELECT 
        id, 
        user_id, 
        company_name, 
        CASE
          WHEN COALESCE(total_sponsored_amount, 0) >= 20000000 THEN 'platinum'
          WHEN COALESCE(total_sponsored_amount, 0) >= 5000000 THEN 'gold'
          WHEN COALESCE(total_sponsored_amount, 0) >= 1000000 THEN 'silver'
          ELSE 'bronze'
        END AS tier,
        total_sponsored_amount,
        events,
        people_reached,
        logo_url
      FROM sponsors
      ORDER BY total_sponsored_amount DESC, company_name ASC
    `);

    console.log('[SPONSORS_GET_PUBLIC] Query executed:', {
      rowsReturned: result.rows.length,
      data: result.rows.map(r => ({
        id: r.id,
        company_name: r.company_name,
        total_sponsored_amount: r.total_sponsored_amount,
        events: r.events,
        people_reached: r.people_reached
      }))
    });

    return res.json({
      success: true,
      data: result.rows,
    });
  } catch (error) {
    console.error('[SPONSORS_GET_PUBLIC] Error occurred:', {
      message: (error as any).message,
      stack: (error as any).stack,
      timestamp: new Date().toISOString()
    });
    return res.status(500).json({ error: 'Failed to fetch sponsors' });
  }
});

// Get all sponsors (for admin dashboard)
router.get("/sponsors", verifyAdmin, async (req: Request, res: Response) => {
  try {
    console.log('[SPONSORS_GET] Request received:', {
      timestamp: new Date().toISOString()
    });

    const result = await db.query(`
      SELECT 
        id, 
        user_id, 
        company_name, 
        CASE
          WHEN COALESCE(total_sponsored_amount, 0) >= 20000000 THEN 'platinum'
          WHEN COALESCE(total_sponsored_amount, 0) >= 5000000 THEN 'gold'
          WHEN COALESCE(total_sponsored_amount, 0) >= 1000000 THEN 'silver'
          ELSE 'bronze'
        END AS tier,
        total_sponsored_amount,
        events,
        people_reached,
        logo_url
      FROM sponsors
      ORDER BY total_sponsored_amount DESC, company_name ASC
    `);

    console.log('[SPONSORS_GET] Query executed:', {
      rowsReturned: result.rows.length,
      data: result.rows.map(r => ({
        id: r.id,
        company_name: r.company_name,
        total_sponsored_amount: r.total_sponsored_amount,
        events: r.events,
        people_reached: r.people_reached
      }))
    });

    return res.json({
      success: true,
      data: result.rows,
    });
  } catch (error) {
    console.error('[SPONSORS_GET] Error occurred:', {
      message: (error as any).message,
      stack: (error as any).stack,
      timestamp: new Date().toISOString()
    });
    return res.status(500).json({ error: 'Failed to fetch sponsors' });
  }
});

// ✅ PUBLIC: Update sponsor metrics (no auth required - for testing)
router.put("/sponsors-public/:id", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { total_sponsored_amount, events, people_reached } = req.body;

    console.log('[SPONSOR_UPDATE_PUBLIC] Request received:', {
      sponsorId: id,
      payload: { total_sponsored_amount, events, people_reached },
      timestamp: new Date().toISOString()
    });

    const updates: string[] = [];
    const params: any[] = [];
    let paramIndex = 1;

    if (total_sponsored_amount !== undefined) {
      updates.push(`total_sponsored_amount = $${paramIndex}`);
      params.push(total_sponsored_amount);
      paramIndex++;
    }

    if (events !== undefined) {
      updates.push(`events = $${paramIndex}`);
      params.push(events);
      paramIndex++;
    }

    if (people_reached !== undefined) {
      updates.push(`people_reached = $${paramIndex}`);
      params.push(people_reached);
      paramIndex++;
    }

    if (updates.length === 0) {
      console.log('[SPONSOR_UPDATE_PUBLIC] No fields to update');
      return res.status(400).json({ error: 'No fields to update' });
    }

    updates.push(
      `tier = CASE
         WHEN COALESCE(total_sponsored_amount, 0) >= 20000000 THEN 'platinum'
         WHEN COALESCE(total_sponsored_amount, 0) >= 5000000 THEN 'gold'
         WHEN COALESCE(total_sponsored_amount, 0) >= 1000000 THEN 'silver'
         ELSE 'bronze'
       END`
    );

    updates.push(`updated_at = CURRENT_TIMESTAMP`);
    params.push(id);

    const query = `UPDATE sponsors SET ${updates.join(', ')} WHERE id = $${paramIndex} RETURNING *`;
    console.log('[SPONSOR_UPDATE_PUBLIC] Executing query with params:', params);

    const result = await db.query(query, params);

    console.log('[SPONSOR_UPDATE_PUBLIC] Query result:', {
      rowsAffected: result.rowCount,
      returnedData: result.rows[0]
    });

    if (result.rows.length === 0) {
      console.log('[SPONSOR_UPDATE_PUBLIC] Sponsor not found');
      return res.status(404).json({ error: 'Sponsor not found' });
    }

    return res.json({
      success: true,
      data: result.rows[0],
      message: 'Sponsor updated successfully',
    });
  } catch (error) {
    console.error('[SPONSOR_UPDATE_PUBLIC] Error:', (error as any).message);
    return res.status(500).json({ error: 'Failed to update sponsor' });
  }
});

// Update sponsor metrics (requires admin auth)
router.put("/sponsors/:id", verifyAdmin, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { total_sponsored_amount, events, people_reached } = req.body;

    console.log('[SPONSOR_UPDATE] Request received:', {
      sponsorId: id,
      payload: { total_sponsored_amount, events, people_reached },
      timestamp: new Date().toISOString()
    });

    const updates: string[] = [];
    const params: any[] = [];
    let paramIndex = 1;

    if (total_sponsored_amount !== undefined) {
      console.log('[SPONSOR_UPDATE] Adding total_sponsored_amount to update:', total_sponsored_amount);
      updates.push(`total_sponsored_amount = $${paramIndex}`);
      params.push(total_sponsored_amount);
      paramIndex++;
    }

    if (events !== undefined) {
      console.log('[SPONSOR_UPDATE] Adding events to update:', events);
      updates.push(`events = $${paramIndex}`);
      params.push(events);
      paramIndex++;
    }

    if (people_reached !== undefined) {
      console.log('[SPONSOR_UPDATE] Adding people_reached to update:', people_reached);
      updates.push(`people_reached = $${paramIndex}`);
      params.push(people_reached);
      paramIndex++;
    }

    if (updates.length === 0) {
      console.log('[SPONSOR_UPDATE] No fields to update - returning 400');
      return res.status(400).json({ error: 'No fields to update' });
    }

    updates.push(
      `tier = CASE
         WHEN COALESCE(total_sponsored_amount, 0) >= 20000000 THEN 'platinum'
         WHEN COALESCE(total_sponsored_amount, 0) >= 5000000 THEN 'gold'
         WHEN COALESCE(total_sponsored_amount, 0) >= 1000000 THEN 'silver'
         ELSE 'bronze'
       END`
    );

    updates.push(`updated_at = CURRENT_TIMESTAMP`);
    params.push(id);

    const query = `UPDATE sponsors SET ${updates.join(', ')} WHERE id = $${paramIndex} RETURNING *`;
    console.log('[SPONSOR_UPDATE] Executing query:', { query, params });

    const result = await db.query(query, params);

    console.log('[SPONSOR_UPDATE] Query result:', {
      rowsAffected: result.rowCount,
      returnedData: result.rows[0]
    });

    if (result.rows.length === 0) {
      console.log('[SPONSOR_UPDATE] Sponsor not found - returning 404');
      return res.status(404).json({ error: 'Sponsor not found' });
    }

    console.log('[SPONSOR_UPDATE] Success - sponsor updated');

    return res.json({
      success: true,
      data: result.rows[0],
      message: 'Sponsor updated successfully',
    });
  } catch (error) {
    console.error('[SPONSOR_UPDATE] Error occurred:', {
      message: (error as any).message,
      stack: (error as any).stack,
      timestamp: new Date().toISOString()
    });
    return res.status(500).json({ error: 'Failed to update sponsor' });
  }
});

// ============================================================
// REGISTERED USERS (Community Admins & Sponsors)
// ============================================================

// GET /api/admin/registered-users - List all community admins and sponsors
router.get('/registered-users', verifyAdmin, async (_req: Request, res: Response) => {
  try {
    const result = await db.query(`
      SELECT
        id,
        email,
        to_jsonb(users)->>'full_name' AS full_name,
        COALESCE(NULLIF(to_jsonb(users)->>'full_name', ''), NULLIF(to_jsonb(users)->>'first_name', ''), split_part(email, '@', 1)) AS first_name,
        role,
        company_name,
        club_name,
        is_approved,
        created_at
      FROM users
      WHERE role IN ('sponsor', 'community_admin') AND is_approved = true
      ORDER BY role, created_at DESC
    `);
    return res.json({ users: result.rows });
  } catch (error) {
    console.error('Error fetching registered users:', error);
    return res.status(500).json({ error: 'Failed to fetch registered users' });
  }
});

// DELETE /api/admin/registered-users/:id - Suspend (delete) a user account
router.delete('/registered-users/:id', verifyAdmin, async (req: Request, res: Response) => {
  const userId = parseInt(req.params.id);
  if (isNaN(userId)) return res.status(400).json({ error: 'Invalid user ID' });

  try {
    // Get user info before deleting
    const userResult = await db.query(
      `SELECT
         id,
         email,
         to_jsonb(users)->>'full_name' AS full_name,
         COALESCE(NULLIF(to_jsonb(users)->>'full_name', ''), NULLIF(to_jsonb(users)->>'first_name', ''), split_part(email, '@', 1)) AS first_name,
         role
       FROM users
       WHERE id = $1`,
      [userId]
    );
    const user = userResult.rows[0];
    if (!user) return res.status(404).json({ error: 'User not found' });

    if (user.role !== 'sponsor' && user.role !== 'community_admin') {
      return res.status(400).json({ error: 'Can only suspend sponsor or community admin accounts' });
    }

    // Delete related records first
    await db.query('DELETE FROM approval_requests WHERE user_id = $1', [userId]);
    await db.query('DELETE FROM sponsors WHERE user_id = $1', [userId]);
    await db.query('DELETE FROM community_members WHERE user_id = $1', [userId]);
    // Delete communities they admin
    await db.query('DELETE FROM communities WHERE admin_id = $1', [userId]);
    // Delete the user
    await db.query('DELETE FROM users WHERE id = $1', [userId]);

    // Send suspension email
    await sendSuspensionEmail(user.email, user.first_name || user.full_name, user.role);

    return res.json({ success: true, message: 'User account has been suspended and notified via email' });
  } catch (error) {
    console.error('Error suspending user:', error);
    return res.status(500).json({ error: 'Failed to suspend user' });
  }
});

export default router;
