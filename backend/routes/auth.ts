// src/routes/auth.ts
import { Router, Request, Response } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { createClient } from '@supabase/supabase-js';
import db from '../db';
import { authenticate, AuthRequest } from '../middleware/auth';
import { upload as localUpload } from '../middleware/upload';
import { upload as cloudinaryUpload } from '../config/cloudinary';
import { upsertSponsorFromRegistration } from '../services/sponsorProfile.service';
import { updateVolunteerInterestsByUserId } from '../services/volunteerProfile.service';

type SignupBody = {
  email?: string;
  password?: string;
  first_name?: string;
  role?: string;
  company_name?: string;
  company_website?: string;
  vision_mission?: string;
  phone_number?: string;
  club_name?: string;
  proof_of_community?: string;
  psychographic?: unknown;
  interests?: unknown;
  full_name?: string;
  community_name?: string;
};

type SigninBody = {
  email?: string;
  password?: string;
};

type GoogleOAuthBody = {
  access_token?: string;
};

const router = Router();
const yJWT_SECRET = process.env.JWT_SECRET || 'dev_secret_change_me';
const SALT_ROUNDS = 10;

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;
const supabase = supabaseUrl && supabaseAnonKey
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

// ============================================================
// EXISTING SIGNUP (KEPT AS-IS, JUST ENHANCED RESPONSE)
// ============================================================
router.post('/signup', localUpload.single('proof_document'), async (req: Request<{}, {}, SignupBody>, res: Response) => {
  const {
    email,
    password,
    first_name,
    full_name,
    role,
    company_name,
    company_website,
    vision_mission,
    phone_number,
    club_name,
    community_name,
    proof_of_community,
  } = req.body || {};

  // Parse JSON strings from FormData (multipart sends everything as strings)
  let psychographic = req.body.psychographic;
  let interests = req.body.interests;
  if (typeof psychographic === 'string') {
    try { psychographic = JSON.parse(psychographic); } catch { psychographic = null; }
  }
  if (typeof interests === 'string') {
    try { interests = JSON.parse(interests); } catch { interests = null; }
  }

  const proofDocumentUrl = req.file ? `/uploads/proofs/${req.file.filename}` : null;

  if (!email || !password) return res.status(400).json({ error: 'Email and password required' });

  try {
    const hash = await bcrypt.hash(password, SALT_ROUNDS);
    const signupRole = (role || 'volunteer').trim().toLowerCase();
    
    // For sponsor or community_admin roles, create pending user without approved role
    const shouldRequireApproval = signupRole === 'sponsor' || signupRole === 'community_admin';
    
    const result = await db.query(
      `INSERT INTO users (email, password_hash, full_name, role, is_approved)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, email, full_name, role, is_approved, created_at`,
      [
        email,
        hash,
        full_name || first_name || null, // NEW: Support both field names
        signupRole,
        !shouldRequireApproval
      ]
    );

    const user = result.rows[0];
    
    // Keep sponsor registration as source of truth for profile data.
    if (signupRole === 'sponsor') {
      await upsertSponsorFromRegistration(user.id, {
        companyName: company_name || null,
        description: vision_mission || null,
        website: company_website || null,
        contactEmail: email,
        phoneNumber: phone_number || null,
        interests,
      });
    }

    // NEW: Create community if role is community_admin
    let communityId: number | null = null;
    if (signupRole === 'community_admin' && (community_name || club_name) && !shouldRequireApproval) {
      const communityResult = await db.query(
        `INSERT INTO communities (name, admin_id, member_count)
         VALUES ($1, $2, 0)
         RETURNING id`,
        [community_name || club_name, user.id]
      );
      communityId = communityResult.rows[0].id;
    }
    
    // EXISTING: Create approval request if role requires approval
    if (shouldRequireApproval) {
      await db.query(
        `INSERT INTO approval_requests (user_id, requested_role, company_name, company_website, vision_mission, club_name, proof_of_community, proof_document_url, psychographic, interests, status)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9::jsonb, $10::jsonb, 'pending')`,
        [
          user.id, 
          signupRole, 
          company_name || null,
          company_website || null,
          vision_mission || null,
          club_name || community_name || null,
          proof_of_community || null,
          proofDocumentUrl,
          psychographic ? JSON.stringify(psychographic) : null,
          interests ? JSON.stringify(interests) : null
        ]
      );

      // NEW: Create notifications for all admin users about the new approval request
      try {
        // Fetch all admin users
        const adminResult = await db.query('SELECT id FROM users WHERE is_admin = true');
        const adminIds = adminResult.rows.map(row => row.id);

        // Create notification for each admin
        for (const adminId of adminIds) {
          const roleLabel = signupRole === 'sponsor' ? 'Sponsor' : 'Community Admin';
          const title = `New ${roleLabel} Registration`;
          const message = `${user.full_name || user.email} has requested to register as a ${roleLabel}. Review and approve in the approvals section.`;
          
          await db.query(
            `INSERT INTO notifications (user_id, title, message, type, is_read, created_at)
             VALUES ($1, $2, $3, $4, false, NOW())`,
            [adminId, title, message, 'approval_request']
          );
        }
        console.log(`[AUTH] Created notifications for ${adminIds.length} admins`);
      } catch (notificationErr) {
        console.error('[AUTH] Failed to create notifications:', notificationErr);
        // Don't fail the registration if notifications fail
      }
    } else if (signupRole === 'volunteer' || signupRole === 'user') {
      // Keep volunteer interests in the approval workflow source-of-truth for profile reads/updates.
      await updateVolunteerInterestsByUserId(user.id, interests, signupRole);
    }

    const token = jwt.sign({ userId: user.id, email: user.email }, yJWT_SECRET, { expiresIn: '7d' });

    // NEW: Enhanced response format to match frontend API
    return res.status(201).json({
      success: true, // NEW: Added success field
      data: { // NEW: Wrapped in data object
        user: {
          id: user.id,
          email: user.email,
          full_name: user.full_name, // NEW: Return full_name
          role: user.role,
          is_approved: user.is_approved,
          community_id: communityId, // NEW: Return community_id
          community_ids: communityId ? [communityId] : []
        },
        token
      },
      message: shouldRequireApproval 
        ? 'Account created. Waiting for admin approval.' 
        : 'Account created successfully'
    });
  } catch (err) {
    const pgError = err as { code?: string };
    if (pgError.code === '23505') return res.status(409).json({ error: 'Email already exists' });
    console.error(err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// ============================================================
// EXISTING SIGNIN (KEPT AS-IS, JUST ENHANCED RESPONSE)
// ============================================================
router.post('/signin', async (req: Request<{}, {}, SigninBody>, res: Response) => {
  const rawEmail = req.body?.email;
  const rawPassword = req.body?.password;

  const email = typeof rawEmail === 'string' ? rawEmail.trim().toLowerCase() : '';
  const password = typeof rawPassword === 'string' ? rawPassword.trim() : '';

  if (!email || !password) return res.status(400).json({ error: 'Email and password required' });

  try {
    const result = await db.query(
      'SELECT id, email, password_hash, full_name, club_name, profile_image_url, is_admin, role, is_approved FROM users WHERE email = $1',
      [email]
    );
    const user = result.rows[0];
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });

    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) return res.status(401).json({ error: 'Invalid credentials' });

    // Block unapproved sponsors and community admins
    if ((user.role === 'sponsor' || user.role === 'community_admin') && !user.is_approved) {
      return res.status(403).json({ error: 'Your account is pending admin approval. Please wait for approval before signing in.' });
    }

    const token = jwt.sign({ userId: user.id, email: user.email }, yJWT_SECRET, { expiresIn: '7d' });

    // ✅ FIXED: Get ALL community IDs for the user!
    let communityIds: number[] = [];
    const communityResult = await db.query(`
      SELECT community_id
      FROM (
        SELECT id AS community_id, 0 AS priority
        FROM communities
        WHERE admin_id = $1

        UNION ALL

        SELECT community_id, 1 AS priority
        FROM community_members
        WHERE user_id = $1
      ) AS ranked_communities
      GROUP BY community_id
      ORDER BY MIN(priority), community_id
    `, [user.id]);

    communityIds = communityResult.rows.map(row => row.community_id);

    // NEW: Enhanced response format with the array of IDs included!
    return res.json({
      success: true,
      data: { 
        user: { 
          id: user.id, 
          email: user.email,
          full_name: user.full_name,
          club_name: user.club_name,
          profile_image_url: user.profile_image_url,
          isAdmin: user.is_admin || false,
          role: user.role,
          is_approved: user.is_approved,
          community_id: communityIds[0] || null, // Keep for old code
          community_ids: communityIds            // NEW array for your React frontend!
        }, 
        token 
      }
    });
  } catch (err) {
    console.error('Signin error:', err instanceof Error ? err.message : err);
    if (err instanceof Error) {
      console.error('Stack:', err.stack);
    }
    return res.status(500).json({ error: 'Internal server error', details: err instanceof Error ? err.message : String(err) });
  }
});

// ============================================================
// NEW: GOOGLE OAUTH VIA SUPABASE TOKEN EXCHANGE
// ============================================================
router.post('/oauth/google', async (req: Request<{}, {}, GoogleOAuthBody>, res: Response) => {
  const accessToken = req.body?.access_token;

  if (!accessToken) {
    return res.status(400).json({ error: 'access_token is required' });
  }

  if (!supabase) {
    return res.status(500).json({
      error: 'Supabase OAuth is not configured on backend (SUPABASE_URL / SUPABASE_ANON_KEY missing)'
    });
  }

  try {
    const { data, error } = await supabase.auth.getUser(accessToken);
    if (error || !data?.user?.email) {
      return res.status(401).json({ error: 'Invalid Supabase access token' });
    }

    const email = data.user.email.trim().toLowerCase();
    const metadata = data.user.user_metadata || {};
    const fullName = (metadata.full_name || metadata.name || email.split('@')[0]) as string;

    let result = await db.query(
      'SELECT id, email, full_name, is_admin, role, is_approved FROM users WHERE email = $1',
      [email]
    );

    let user = result.rows[0];

    if (!user) {
      const generatedPassword = `oauth_google_${data.user.id}`;
      const hash = await bcrypt.hash(generatedPassword, SALT_ROUNDS);

      const insertResult = await db.query(
        `INSERT INTO users (email, password_hash, full_name, role, is_approved)
         VALUES ($1, $2, $3, 'volunteer', true)
         RETURNING id, email, full_name, is_admin, role, is_approved`,
        [email, hash, fullName]
      );

      user = insertResult.rows[0];
    }

    const token = jwt.sign({ userId: user.id, email: user.email }, yJWT_SECRET, { expiresIn: '7d' });

    const communityResult = await db.query(
      `SELECT community_id FROM community_members WHERE user_id = $1
       UNION
       SELECT id as community_id FROM communities WHERE admin_id = $1`,
      [user.id]
    );

    const communityIds = communityResult.rows.map((row: { community_id: number }) => row.community_id);

    return res.json({
      success: true,
      data: {
        user: {
          id: user.id,
          email: user.email,
          full_name: user.full_name,
          isAdmin: user.is_admin || false,
          role: user.role,
          is_approved: user.is_approved,
          community_id: communityIds[0] || null,
          community_ids: communityIds,
        },
        token,
      },
    });
  } catch (err) {
    console.error('Google OAuth exchange error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// ============================================================
// NEW: GET CURRENT USER
// ============================================================
router.get('/me', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const result = await db.query(
      `SELECT id, email, full_name, club_name, profile_image_url, role, is_approved, is_admin, created_at 
       FROM users WHERE id = $1`,
      [req.user.id]
    );

    const user = result.rows[0];
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

// ✅ FIXED: Get ALL community IDs for the user (Memberships + Admin roles)!
    const communityResult = await db.query(`
      SELECT community_id
      FROM (
        SELECT id AS community_id, 0 AS priority
        FROM communities
        WHERE admin_id = $1

        UNION ALL

        SELECT community_id, 1 AS priority
        FROM community_members
        WHERE user_id = $1
      ) AS ranked_communities
      GROUP BY community_id
      ORDER BY MIN(priority), community_id
    `, [user.id]);

    // Map the combined rows into a simple array of numbers: [1, 5]
    const communityIds = communityResult.rows.map((row: any) => row.community_id);

    return res.json({
      success: true,
      data: {
        id: user.id,
        email: user.email,
        full_name: user.full_name,
        club_name: user.club_name,
        profile_image_url: user.profile_image_url,
        role: user.role,
        is_approved: user.is_approved,
        isAdmin: user.is_admin || false,
        community_id: communityIds[0] || null, // (Keep this so old code doesn't break!)
        community_ids: communityIds,           // (Add this new list for our frontend!)
      },
    });
  } catch (error) {
    console.error('Get user error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// ============================================================
// NEW: UPDATE PROFILE
// ============================================================
router.put('/profile', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { full_name, email } = req.body;

    if (!full_name && !email) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    const updates: string[] = [];
    const params: any[] = [];
    let paramIndex = 1;

    if (full_name) {
      updates.push(`full_name = $${paramIndex}`);
      params.push(full_name);
      paramIndex++;
    }

    if (email) {
      updates.push(`email = $${paramIndex}`);
      params.push(email);
      paramIndex++;
    }

    updates.push(`updated_at = CURRENT_TIMESTAMP`);
    params.push(req.user!.id);

    const result = await db.query(
      `UPDATE users SET ${updates.join(', ')} WHERE id = $${paramIndex} RETURNING id, email, full_name, club_name, profile_image_url, role, is_approved, is_admin`,
      params
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    return res.json({
      success: true,
      data: result.rows[0],
      message: 'Profile updated successfully',
    });
  } catch (error: any) {
    if (error.code === '23505') {
      return res.status(409).json({ error: 'Email already exists' });
    }
    console.error('Update profile error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// ============================================================
// NEW: CHANGE PASSWORD
// ============================================================
router.post('/change-password', authenticate, async (req: AuthRequest, res: Response) => {
  const { old_password, new_password } = req.body;

  if (!old_password || !new_password) {
    return res.status(400).json({ error: 'Old and new passwords required' });
  }

  try {
    const result = await db.query(
      'SELECT password_hash FROM users WHERE id = $1',
      [req.user!.id]
    );

    const user = result.rows[0];
    const match = await bcrypt.compare(old_password, user.password_hash);

    if (!match) {
      return res.status(401).json({ error: 'Incorrect old password' });
    }

    const newHash = await bcrypt.hash(new_password, SALT_ROUNDS);
    await db.query('UPDATE users SET password_hash = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2', [
      newHash,
      req.user!.id,
    ]);

    return res.json({ 
      success: true, 
      message: 'Password changed successfully' 
    });
  } catch (error) {
    console.error('Change password error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});


// ============================================================
// NEW: UPDATE PROFILE IMAGE
// ============================================================
router.post('/profile-image', authenticate, cloudinaryUpload.single('image'), async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    if (!req.file) {
      return res.status(400).json({ error: 'Profile image file is required' });
    }

    const profileImageUrl = req.file.path;

    const result = await db.query(
      `UPDATE users
       SET profile_image_url = $1, updated_at = CURRENT_TIMESTAMP
       WHERE id = $2
       RETURNING id, email, full_name, club_name, profile_image_url, role, is_approved, is_admin`,
      [profileImageUrl, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const updatedUser = result.rows[0];

    if (updatedUser.role === 'community_admin') {
      await db.query(
        `UPDATE communities
         SET logo_url = $1,
             updated_at = CURRENT_TIMESTAMP
         WHERE admin_id = $2`,
        [profileImageUrl, req.user.id]
      );
    }

    return res.json({
      success: true,
      data: updatedUser,
      message: 'Profile image updated successfully',
    });
  } catch (error) {
    console.error('Update profile image error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});



// ============================================================
// NEW: LOGOUT (optional - mainly client-side token removal)
// ============================================================
router.post('/logout', authenticate, async (req: AuthRequest, res: Response) => {
  // In a real app, you might want to blacklist the token
  return res.json({ 
    success: true, 
    message: 'Logged out successfully' 
  });
});

export default router;