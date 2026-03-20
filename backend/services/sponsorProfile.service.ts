import db from '../db';

interface SponsorRow {
  id: number;
  user_id: number;
  company_name: string | null;
  tier: string | null;
  industry: string | null;
  description: string | null;
  logo_url: string | null;
  website: string | null;
  contact_email: string | null;
  phone_number: string | null;
  preferred_categories: unknown;
  min_budget: unknown;
  max_budget: unknown;
  total_sponsored_amount: unknown;
  events: unknown;
  people_reached: string | null;
  created_at: Date | string;
  updated_at: Date | string;
}

interface UserRow {
  id: number;
  email: string;
  full_name: string | null;
  company_name: string | null;
  profile_image_url: string | null;
}

interface InterestRow {
  interest: string;
}

export interface SponsorProfile {
  id: number;
  userId: number;
  fullName: string;
  companyName: string;
  industry: string;
  description: string;
  logoUrl: string;
  website: string;
  contactEmail: string;
  phoneNumber: string;
  tier: string;
  interests: string[];
  preferredCategories: string[];
  minBudget: number | null;
  maxBudget: number | null;
  totalSponsoredAmount: number;
  events: number;
  peopleReached: string;
  createdAt: string;
  updatedAt: string;
}

export interface SponsorProfileUpdateInput {
  companyName?: string | null;
  industry?: string | null;
  description?: string | null;
  website?: string | null;
  contactEmail?: string | null;
  phoneNumber?: string | null;
  tier?: string | null;
  minBudget?: number | null;
  maxBudget?: number | null;
}

export interface SponsorRegistrationInput {
  companyName?: string | null;
  industry?: string | null;
  description?: string | null;
  website?: string | null;
  contactEmail?: string | null;
  phoneNumber?: string | null;
  logoUrl?: string | null;
  interests?: unknown;
}

let sponsorSchemaReady: Promise<void> | null = null;

const normalizeText = (value: unknown): string | null => {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
};

const toNumberOrNull = (value: unknown): number | null => {
  if (value === null || value === undefined) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
};

const toDateString = (value: Date | string | null | undefined): string => {
  if (!value) return '';
  if (value instanceof Date) return value.toISOString();
  return String(value);
};

const normalizeInterestLabel = (raw: string): string => {
  const cleaned = raw.replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim();
  if (!cleaned) return '';

  // Preserve user-entered casing if they already used uppercase words.
  if (/[A-Z]/.test(cleaned)) {
    return cleaned;
  }

  return cleaned
    .split(' ')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
};

const normalizeInterests = (raw: unknown): string[] => {
  let values: string[] = [];

  if (Array.isArray(raw)) {
    values = raw.filter((item): item is string => typeof item === 'string');
  } else if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw) as unknown;
      if (Array.isArray(parsed)) {
        values = parsed.filter((item): item is string => typeof item === 'string');
      }
    } catch {
      values = raw.split(',');
    }
  }

  const seen = new Set<string>();
  const normalized: string[] = [];
  for (const item of values) {
    const label = normalizeInterestLabel(item);
    if (!label) continue;

    const key = label.toLowerCase();
    if (seen.has(key)) continue;

    seen.add(key);
    normalized.push(label);
  }

  return normalized;
};

const getSponsorRowByUserId = async (userId: number): Promise<SponsorRow | null> => {
  const result = await db.query(
    `SELECT
       id,
       user_id,
       company_name,
      tier,
       industry,
       description,
       logo_url,
       website,
       contact_email,
       phone_number,
       preferred_categories,
       min_budget,
       max_budget,
       total_sponsored_amount,
       events,
       people_reached,
       created_at,
       updated_at
     FROM sponsors
     WHERE user_id = $1
     ORDER BY updated_at DESC NULLS LAST, id DESC
     LIMIT 1`,
    [userId]
  );

  return (result.rows[0] as SponsorRow | undefined) || null;
};

const ensureSponsorRowForUser = async (
  userId: number,
  defaults?: { companyName?: string | null; contactEmail?: string | null }
): Promise<SponsorRow> => {
  const existing = await getSponsorRowByUserId(userId);
  if (existing) {
    return existing;
  }

  const userResult = await db.query(
    'SELECT id, email, full_name, company_name FROM users WHERE id = $1',
    [userId]
  );

  const user = userResult.rows[0] as UserRow | undefined;
  if (!user) {
    throw new Error('USER_NOT_FOUND');
  }

  const insertResult = await db.query(
    `INSERT INTO sponsors (user_id, company_name, contact_email, tier, preferred_categories)
     VALUES ($1, $2, $3, 'basic', '[]'::jsonb)
     RETURNING
       id,
       user_id,
       company_name,
      tier,
       industry,
       description,
       logo_url,
       website,
       contact_email,
       phone_number,
       preferred_categories,
       min_budget,
       max_budget,
       total_sponsored_amount,
       events,
       people_reached,
       created_at,
       updated_at`,
    [
      userId,
      defaults?.companyName ?? user.company_name ?? null,
      defaults?.contactEmail ?? user.email,
    ]
  );

  return insertResult.rows[0] as SponsorRow;
};

const getInterestsForSponsor = async (
  sponsorId: number,
  preferredCategories: unknown
): Promise<string[]> => {
  const interestResult = await db.query(
    `SELECT interest
     FROM sponsor_interests
     WHERE sponsor_id = $1
     ORDER BY id ASC`,
    [sponsorId]
  );

  const rows = interestResult.rows as InterestRow[];
  if (rows.length > 0) {
    return normalizeInterests(rows.map((row) => row.interest));
  }

  return normalizeInterests(preferredCategories);
};

const mapSponsorProfile = (
  sponsor: SponsorRow,
  fullName: string,
  userEmail: string,
  interests: string[]
): SponsorProfile => {
  return {
    id: sponsor.id,
    userId: sponsor.user_id,
    fullName,
    companyName: sponsor.company_name || '',
    industry: sponsor.industry || '',
    description: sponsor.description || '',
    logoUrl: sponsor.logo_url || '',
    website: sponsor.website || '',
    contactEmail: sponsor.contact_email || userEmail || '',
    phoneNumber: sponsor.phone_number || '',
    tier: sponsor.tier || 'basic',
    interests,
    preferredCategories: interests,
    minBudget: toNumberOrNull(sponsor.min_budget),
    maxBudget: toNumberOrNull(sponsor.max_budget),
    totalSponsoredAmount: toNumberOrNull(sponsor.total_sponsored_amount) ?? 0,
    events: toNumberOrNull(sponsor.events) ?? 0,
    peopleReached: sponsor.people_reached || '0',
    createdAt: toDateString(sponsor.created_at),
    updatedAt: toDateString(sponsor.updated_at),
  };
};

export const ensureSponsorProfileSchema = async (): Promise<void> => {
  if (!sponsorSchemaReady) {
    sponsorSchemaReady = (async () => {
      await db.query('ALTER TABLE sponsors ADD COLUMN IF NOT EXISTS industry TEXT');
      await db.query('ALTER TABLE sponsors ADD COLUMN IF NOT EXISTS description TEXT');
      await db.query('ALTER TABLE sponsors ADD COLUMN IF NOT EXISTS website TEXT');
      await db.query('ALTER TABLE sponsors ADD COLUMN IF NOT EXISTS contact_email TEXT');
      await db.query('ALTER TABLE sponsors ADD COLUMN IF NOT EXISTS phone_number TEXT');
      await db.query('ALTER TABLE sponsors ADD COLUMN IF NOT EXISTS logo_url TEXT');

      await db.query(`
        CREATE TABLE IF NOT EXISTS sponsor_interests (
          id SERIAL PRIMARY KEY,
          sponsor_id INTEGER NOT NULL REFERENCES sponsors(id) ON DELETE CASCADE,
          interest TEXT NOT NULL,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
        )
      `);

      await db.query(
        'CREATE INDEX IF NOT EXISTS idx_sponsor_interests_sponsor_id ON sponsor_interests(sponsor_id)'
      );

      await db.query(
        'CREATE UNIQUE INDEX IF NOT EXISTS ux_sponsor_interests_sponsor_interest ON sponsor_interests(sponsor_id, interest)'
      );
    })().catch((error) => {
      sponsorSchemaReady = null;
      throw error;
    });
  }

  await sponsorSchemaReady;
};

export const getSponsorProfileByUserId = async (userId: number): Promise<SponsorProfile | null> => {
  await ensureSponsorProfileSchema();

  const userResult = await db.query(
    'SELECT id, email, full_name, company_name FROM users WHERE id = $1',
    [userId]
  );
  const user = userResult.rows[0] as UserRow | undefined;
  if (!user) {
    return null;
  }

  const sponsor = await ensureSponsorRowForUser(userId, {
    companyName: undefined,
    contactEmail: user.email,
  });

  const interests = await getInterestsForSponsor(sponsor.id, sponsor.preferred_categories);

  return mapSponsorProfile(
    sponsor,
    user.full_name || user.email,
    user.email,
    interests
  );
};

export const upsertSponsorFromRegistration = async (
  userId: number,
  input: SponsorRegistrationInput
): Promise<SponsorProfile | null> => {
  await ensureSponsorProfileSchema();

  const normalizedInterests = normalizeInterests(input.interests);
  const normalizedCompanyName = normalizeText(input.companyName);
  const derivedIndustry = normalizeText(input.industry) || normalizedInterests[0] || null;

  const sponsor = await ensureSponsorRowForUser(userId, {
    companyName: normalizedCompanyName,
    contactEmail: normalizeText(input.contactEmail),
  });

  const updates: string[] = [];
  const params: unknown[] = [];

  const pushUpdate = (column: string, value: unknown) => {
    params.push(value);
    updates.push(`${column} = $${params.length}`);
  };

  if (Object.prototype.hasOwnProperty.call(input, 'companyName')) {
    pushUpdate('company_name', normalizeText(input.companyName));
  }
  if (Object.prototype.hasOwnProperty.call(input, 'description')) {
    pushUpdate('description', normalizeText(input.description));
  }
  if (Object.prototype.hasOwnProperty.call(input, 'website')) {
    pushUpdate('website', normalizeText(input.website));
  }
  if (Object.prototype.hasOwnProperty.call(input, 'contactEmail')) {
    pushUpdate('contact_email', normalizeText(input.contactEmail));
  }
  if (Object.prototype.hasOwnProperty.call(input, 'phoneNumber')) {
    pushUpdate('phone_number', normalizeText(input.phoneNumber));
  }
  if (Object.prototype.hasOwnProperty.call(input, 'logoUrl')) {
    pushUpdate('logo_url', normalizeText(input.logoUrl));
  }

  if (derivedIndustry) {
    pushUpdate('industry', derivedIndustry);
  }

  if (updates.length > 0) {
    params.push(sponsor.id);
    await db.query(
      `UPDATE sponsors
       SET ${updates.join(', ')}, updated_at = CURRENT_TIMESTAMP
       WHERE id = $${params.length}`,
      params
    );
  }

  if (input.interests !== undefined) {
    await updateSponsorInterestsByUserId(userId, normalizedInterests);
  }

  return getSponsorProfileByUserId(userId);
};

export const updateSponsorProfileByUserId = async (
  userId: number,
  input: SponsorProfileUpdateInput
): Promise<SponsorProfile | null> => {
  await ensureSponsorProfileSchema();

  const sponsor = await ensureSponsorRowForUser(userId, {
    companyName: normalizeText(input.companyName),
    contactEmail: normalizeText(input.contactEmail),
  });

  const updates: string[] = [];
  const params: unknown[] = [];

  const pushUpdate = (column: string, value: unknown) => {
    params.push(value);
    updates.push(`${column} = $${params.length}`);
  };

  let normalizedCompanyName: string | null | undefined;
  if (Object.prototype.hasOwnProperty.call(input, 'companyName')) {
    normalizedCompanyName = normalizeText(input.companyName);
    pushUpdate('company_name', normalizedCompanyName);
  }
  if (Object.prototype.hasOwnProperty.call(input, 'industry')) {
    pushUpdate('industry', normalizeText(input.industry));
  }
  if (Object.prototype.hasOwnProperty.call(input, 'description')) {
    pushUpdate('description', normalizeText(input.description));
  }
  if (Object.prototype.hasOwnProperty.call(input, 'website')) {
    pushUpdate('website', normalizeText(input.website));
  }
  if (Object.prototype.hasOwnProperty.call(input, 'contactEmail')) {
    pushUpdate('contact_email', normalizeText(input.contactEmail));
  }
  if (Object.prototype.hasOwnProperty.call(input, 'phoneNumber')) {
    pushUpdate('phone_number', normalizeText(input.phoneNumber));
  }
  if (Object.prototype.hasOwnProperty.call(input, 'tier')) {
    pushUpdate('tier', normalizeText(input.tier));
  }
  if (Object.prototype.hasOwnProperty.call(input, 'minBudget')) {
    pushUpdate('min_budget', input.minBudget ?? null);
  }
  if (Object.prototype.hasOwnProperty.call(input, 'maxBudget')) {
    pushUpdate('max_budget', input.maxBudget ?? null);
  }

  if (updates.length === 0) {
    throw new Error('NO_FIELDS_TO_UPDATE');
  }

  params.push(sponsor.id);
  await db.query(
    `UPDATE sponsors
     SET ${updates.join(', ')}, updated_at = CURRENT_TIMESTAMP
     WHERE id = $${params.length}`,
    params
  );

  return getSponsorProfileByUserId(userId);
};

export const updateSponsorInterestsByUserId = async (
  userId: number,
  rawInterests: unknown
): Promise<SponsorProfile | null> => {
  await ensureSponsorProfileSchema();

  const sponsor = await ensureSponsorRowForUser(userId);
  const interests = normalizeInterests(rawInterests);

  const client = await db.pool.connect();
  try {
    await client.query('BEGIN');

    await client.query(
      `UPDATE sponsors
       SET preferred_categories = $1::jsonb,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $2`,
      [JSON.stringify(interests), sponsor.id]
    );

    await client.query('DELETE FROM sponsor_interests WHERE sponsor_id = $1', [sponsor.id]);

    if (interests.length > 0) {
      await client.query(
        `INSERT INTO sponsor_interests (sponsor_id, interest)
         SELECT $1, unnest($2::text[])`,
        [sponsor.id, interests]
      );
    }

    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }

  return getSponsorProfileByUserId(userId);
};

export const updateSponsorLogoByUserId = async (
  userId: number,
  logoUrl: string
): Promise<SponsorProfile | null> => {
  await ensureSponsorProfileSchema();

  const sponsor = await ensureSponsorRowForUser(userId);

  await db.query(
    `UPDATE sponsors
     SET logo_url = $1,
         updated_at = CURRENT_TIMESTAMP
     WHERE id = $2`,
    [logoUrl, sponsor.id]
  );

  await db.query(
    `UPDATE users
     SET profile_image_url = $1,
         updated_at = CURRENT_TIMESTAMP
     WHERE id = $2`,
    [logoUrl, userId]
  );

  return getSponsorProfileByUserId(userId);
};
