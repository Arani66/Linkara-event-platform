// src/routes/sponsor.ts
import { Router, Response } from 'express';
import db from '../db';
import { authenticate, AuthRequest } from '../middleware/auth';
import { requireRole, requireApproval } from '../middleware/roleCheck';
import { upload } from '../middleware/upload';
import {
  ensureSponsorProfileSchema,
  getSponsorProfileByUserId,
  updateSponsorInterestsByUserId,
  updateSponsorLogoByUserId,
  updateSponsorProfileByUserId,
} from '../services/sponsorProfile.service';
import type { SponsorProfileUpdateInput } from '../services/sponsorProfile.service';

const router = Router();

type ProfileUpdateBody = {
  companyName?: unknown;
  company_name?: unknown;
  industry?: unknown;
  description?: unknown;
  website?: unknown;
  contactEmail?: unknown;
  contact_email?: unknown;
  phoneNumber?: unknown;
  phone_number?: unknown;
  tier?: unknown;
  minBudget?: unknown;
  min_budget?: unknown;
  maxBudget?: unknown;
  max_budget?: unknown;
};

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const allowedTiers = new Set(['basic', 'premium', 'enterprise', 'gold', 'silver', 'bronze']);

const normalizeOptionalString = (value: unknown): string | null | undefined => {
  if (value === undefined) return undefined;
  if (value === null) return null;
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
};

const normalizeOptionalNumber = (value: unknown): number | null | undefined => {
  if (value === undefined) return undefined;
  if (value === null || value === '') return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
};

const hasOwn = (source: object, key: string): boolean =>
  Object.prototype.hasOwnProperty.call(source, key);

const pickField = (body: ProfileUpdateBody, camelKey: keyof ProfileUpdateBody, snakeKey?: keyof ProfileUpdateBody): unknown => {
  if (hasOwn(body, String(camelKey))) return body[camelKey];
  if (snakeKey && hasOwn(body, String(snakeKey))) return body[snakeKey];
  return undefined;
};

const buildProfilePayload = (body: ProfileUpdateBody): SponsorProfileUpdateInput => {
  const payload: SponsorProfileUpdateInput = {};

  const companyName = pickField(body, 'companyName', 'company_name');
  if (companyName !== undefined) payload.companyName = normalizeOptionalString(companyName) ?? null;

  const industry = pickField(body, 'industry');
  if (industry !== undefined) payload.industry = normalizeOptionalString(industry) ?? null;

  const description = pickField(body, 'description');
  if (description !== undefined) payload.description = normalizeOptionalString(description) ?? null;

  const website = pickField(body, 'website');
  if (website !== undefined) payload.website = normalizeOptionalString(website) ?? null;

  const contactEmail = pickField(body, 'contactEmail', 'contact_email');
  if (contactEmail !== undefined) payload.contactEmail = normalizeOptionalString(contactEmail) ?? null;

  const phoneNumber = pickField(body, 'phoneNumber', 'phone_number');
  if (phoneNumber !== undefined) payload.phoneNumber = normalizeOptionalString(phoneNumber) ?? null;

  const tier = pickField(body, 'tier');
  if (tier !== undefined) payload.tier = normalizeOptionalString(tier) ?? null;

  const minBudget = pickField(body, 'minBudget', 'min_budget');
  if (minBudget !== undefined) payload.minBudget = normalizeOptionalNumber(minBudget) ?? null;

  const maxBudget = pickField(body, 'maxBudget', 'max_budget');
  if (maxBudget !== undefined) payload.maxBudget = normalizeOptionalNumber(maxBudget) ?? null;

  return payload;
};

// Get own sponsor profile
router.get('/profile', authenticate, requireRole('sponsor'), requireApproval, async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const profile = await getSponsorProfileByUserId(userId);
    if (!profile) {
      return res.status(404).json({ error: 'Sponsor profile not found' });
    }

    return res.json({
      success: true,
      data: profile,
    });
  } catch (error) {
    console.error('Get sponsor profile error:', error);
    return res.status(500).json({ error: 'Failed to fetch sponsor profile' });
  }
});

// Create sponsor profile (backward-compatible alias)
router.post('/profile', authenticate, requireRole('sponsor'), requireApproval, async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const body = (req.body || {}) as ProfileUpdateBody;
    const payload = buildProfilePayload(body);

    const profile = await updateSponsorProfileByUserId(userId, payload);

    return res.status(201).json({
      success: true,
      data: profile,
      message: 'Sponsor profile created successfully',
    });
  } catch (error) {
    if (error instanceof Error && error.message === 'NO_FIELDS_TO_UPDATE') {
      return res.status(400).json({ error: 'No fields to update' });
    }

    console.error('Create sponsor profile error:', error);
    return res.status(500).json({ error: 'Failed to create sponsor profile' });
  }
});

// Update sponsor profile
router.put('/profile', authenticate, requireRole('sponsor'), requireApproval, async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const body = (req.body || {}) as ProfileUpdateBody;
    const payload = buildProfilePayload(body);

    if (payload.website && !/^https?:\/\//i.test(payload.website)) {
      return res.status(400).json({ error: 'Website must start with http:// or https://' });
    }

    if (payload.contactEmail && !emailPattern.test(payload.contactEmail)) {
      return res.status(400).json({ error: 'Invalid contact email format' });
    }

    if (payload.phoneNumber && payload.phoneNumber.length > 30) {
      return res.status(400).json({ error: 'Phone number is too long' });
    }

    if (payload.tier && !allowedTiers.has(payload.tier.toLowerCase())) {
      return res.status(400).json({ error: 'Invalid sponsor tier' });
    }

    if (payload.tier) {
      payload.tier = payload.tier.toLowerCase();
    }

    if (
      typeof payload.minBudget === 'number' &&
      typeof payload.maxBudget === 'number' &&
      payload.minBudget > payload.maxBudget
    ) {
      return res.status(400).json({ error: 'minBudget cannot be greater than maxBudget' });
    }

    const profile = await updateSponsorProfileByUserId(userId, payload);

    return res.json({
      success: true,
      data: profile,
      message: 'Sponsor profile updated successfully',
    });
  } catch (error) {
    if (error instanceof Error && error.message === 'NO_FIELDS_TO_UPDATE') {
      return res.status(400).json({ error: 'No fields to update' });
    }

    console.error('Update sponsor profile error:', error);
    return res.status(500).json({ error: 'Failed to update sponsor profile' });
  }
});

// Update sponsor interests (replaces entire list)
router.put('/interests', authenticate, requireRole('sponsor'), requireApproval, async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const interests = req.body?.interests;
    if (!Array.isArray(interests)) {
      return res.status(400).json({ error: 'interests must be an array of strings' });
    }

    const profile = await updateSponsorInterestsByUserId(userId, interests);

    return res.json({
      success: true,
      data: profile,
      message: 'Sponsor interests updated successfully',
    });
  } catch (error) {
    console.error('Update sponsor interests error:', error);
    return res.status(500).json({ error: 'Failed to update sponsor interests' });
  }
});

// Update sponsor preferred categories (alias for interests)
router.put('/categories', authenticate, requireRole('sponsor'), requireApproval, async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const preferredCategories = req.body?.preferredCategories ?? req.body?.categories ?? req.body?.interests;
    if (!Array.isArray(preferredCategories)) {
      return res.status(400).json({ error: 'preferredCategories must be an array of strings' });
    }

    const profile = await updateSponsorInterestsByUserId(userId, preferredCategories);

    return res.json({
      success: true,
      data: profile,
      message: 'Sponsor categories updated successfully',
    });
  } catch (error) {
    console.error('Update sponsor categories error:', error);
    return res.status(500).json({ error: 'Failed to update sponsor categories' });
  }
});

// Upload/update sponsor logo
router.post('/logo', authenticate, requireRole('sponsor'), requireApproval, upload.single('logo'), async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    if (!req.file) {
      return res.status(400).json({ error: 'Logo file is required' });
    }

    const logoUrl = `/uploads/logos/${req.file.filename}`;
    const profile = await updateSponsorLogoByUserId(userId, logoUrl);

    return res.status(201).json({
      success: true,
      data: profile,
      message: 'Sponsor logo updated successfully',
    });
  } catch (error) {
    console.error('Update sponsor logo error:', error);
    return res.status(500).json({ error: 'Failed to update sponsor logo' });
  }
});

// Get all sponsors (for community admin to select)
router.get('/', authenticate, async (_req: AuthRequest, res: Response) => {
  try {
    await ensureSponsorProfileSchema();

    const result = await db.query(`
      SELECT
        s.id,
        s.user_id,
        s.company_name,
        s.industry,
        s.logo_url,
        s.tier,
        s.preferred_categories,
        s.min_budget,
        s.max_budget,
        s.total_sponsored_amount,
        s.events,
        s.people_reached,
        u.email,
        u.full_name
      FROM sponsors s
      JOIN users u ON s.user_id = u.id
      WHERE u.is_approved = true AND u.role = 'sponsor'
      ORDER BY s.total_sponsored_amount DESC, s.company_name ASC
    `);

    return res.json({
      success: true,
      data: result.rows,
    });
  } catch (error) {
    console.error('Get sponsors error:', error);
    return res.status(500).json({ error: 'Failed to fetch sponsors' });
  }
});

// Get sponsor by ID
router.get('/:id(\\d+)', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    await ensureSponsorProfileSchema();
    const id = Number(req.params.id);

    const result = await db.query(
      `SELECT s.*, u.email, u.full_name, COALESCE(u.profile_image_url, s.logo_url) AS logo_url
       FROM sponsors s
       JOIN users u ON s.user_id = u.id
       WHERE s.id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Sponsor not found' });
    }

    const sponsor = result.rows[0] as {
      id: number;
      preferred_categories: unknown;
      [key: string]: unknown;
    };

    const interestsResult = await db.query(
      'SELECT interest FROM sponsor_interests WHERE sponsor_id = $1 ORDER BY id ASC',
      [sponsor.id]
    );

    const interestsFromTable = interestsResult.rows
      .map((row) => row.interest)
      .filter((interest): interest is string => typeof interest === 'string');

    const interests = interestsFromTable.length > 0
      ? interestsFromTable
      : Array.isArray(sponsor.preferred_categories)
        ? sponsor.preferred_categories.filter(
            (interest): interest is string => typeof interest === 'string'
          )
        : [];

    return res.json({
      success: true,
      data: {
        ...sponsor,
        interests,
      },
    });
  } catch (error) {
    console.error('Get sponsor error:', error);
    return res.status(500).json({ error: 'Failed to fetch sponsor' });
  }
});

export default router;