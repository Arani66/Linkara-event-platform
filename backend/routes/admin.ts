import { Router, Request, Response } from "express";
import db from "../db";
import jwt from "jsonwebtoken";
import { sendApprovalEmail, sendRejectionEmail } from "../email";

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || "dev_secret_change_me";

// Middleware to verify admin
async function verifyAdmin(req: Request, res: Response, next: Function) {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ error: "No token provided" });

  const token = authHeader.split(" ")[1];
  if (!token) return res.status(401).json({ error: "No token provided" });

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as {
      userId: number;
      email: string;
    };
    const result = await db.query("SELECT is_admin FROM users WHERE id = $1", [
      decoded.userId,
    ]);
    const user = result.rows[0];

    if (!user || !user.is_admin) {
      return res.status(403).json({ error: "Admin access required" });
    }

    req.body._adminId = decoded.userId;
    next();
  } catch (err) {
    console.error(err);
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
        u.first_name, 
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
        ar.club_name, 
        ar.proof_of_community, 
        ar.psychographic,
        ar.interests,
        ar.status, 
        ar.created_at,
        u.email,
        u.first_name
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
        "SELECT email, first_name FROM users WHERE id = $1",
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

      // ============================================================
      // NEW: If the approved role is community_admin, auto-create
      // their community channel in the communities table.
      // This is the moment the community is born.
      // ============================================================
      if (request.requested_role === "community_admin") {
        await db.query(
          `INSERT INTO communities (user_id, club_name)
         VALUES ($1, $2)`,
          [request.user_id, request.club_name],
        );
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
        "SELECT email, first_name FROM users WHERE id = $1",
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
      "SELECT id, email, first_name FROM users WHERE id = $1 AND is_admin = true",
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
    // Get all approved community admins
    const result = await db.query(
      `SELECT DISTINCT id, club_name, email FROM users 
       WHERE is_approved = true AND role = 'community_admin' 
       ORDER BY club_name ASC`,
    );

    const communities = result.rows;

    // Split into "My Communities" and "Suggested" (for now, all are suggested)
    // In a full implementation, you could track which communities the admin manages
    const myCommunities = communities.slice(
      0,
      Math.ceil(communities.length / 2),
    );
    const suggestedCommunities = communities.slice(
      Math.ceil(communities.length / 2),
    );

    return res.json({
      myCommunities,
      suggestedCommunities,
      total: communities.length,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to fetch communities" });
  }
});

export default router;
