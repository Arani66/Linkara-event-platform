import db from '../db';

interface VolunteerUserRow {
  id: number;
  email: string;
  full_name: string | null;
  first_name: string | null;
  role: string | null;
  club_name: string | null;
  profile_image_url: string | null;
  interests: unknown;
}

interface ApprovalInterestRow {
  id: number;
  requested_role: string;
  interests: unknown;
}

interface CountRow {
  count: string;
}

export interface VolunteerProfile {
  id: number;
  userId: number;
  name: string;
  email: string;
  role: 'Volunteer';
  membership: string | null;
  eventsAttended: number;
  communitiesJoined: number;
  interests: string[];
  profileImageUrl: string | null;
}

export interface VolunteerProfileUpdateInput {
  fullName?: string;
  membership?: string | null;
}

let volunteerSchemaReady: Promise<void> | null = null;

const normalizeText = (value: unknown): string | null => {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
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
    const cleaned = item.trim();
    if (!cleaned) continue;

    const key = cleaned.toLowerCase();
    if (seen.has(key)) continue;

    seen.add(key);
    normalized.push(cleaned);
  }

  return normalized;
};

const parseCount = (value: string | undefined): number => {
  const parsed = Number.parseInt(value ?? '0', 10);
  return Number.isNaN(parsed) ? 0 : parsed;
};

const getVolunteerDisplayName = (user: VolunteerUserRow): string => {
  const fullName = normalizeText(user.full_name);
  if (fullName) return fullName;

  const firstName = normalizeText(user.first_name);
  if (firstName) return firstName;

  const emailPrefix = user.email.split('@')[0]?.trim();
  if (emailPrefix) return emailPrefix;

  return 'Volunteer';
};

const isVolunteerLikeRole = (role: string | null | undefined): boolean => {
  const normalized = (role || '').trim().toLowerCase();
  return normalized === '' || normalized === 'volunteer' || normalized === 'user';
};

const getVolunteerApprovalRole = (role: string | null | undefined): string => {
  return (role || '').trim().toLowerCase() === 'user' ? 'user' : 'volunteer';
};

const getPreferredInterestRecord = async (userId: number): Promise<ApprovalInterestRow | null> => {
  const result = await db.query(
    `SELECT id, requested_role, interests
     FROM approval_requests
     WHERE user_id = $1
       AND requested_role IN ('volunteer', 'user')
     ORDER BY
       CASE
         WHEN status = 'approved' THEN 0
         WHEN status = 'pending' THEN 1
         ELSE 2
       END,
       updated_at DESC NULLS LAST,
       created_at DESC,
       id DESC
     LIMIT 1`,
    [userId]
  );

  return (result.rows[0] as ApprovalInterestRow | undefined) || null;
};

const countSafely = async (query: string, params: unknown[]): Promise<number> => {
  try {
    const result = await db.query(query, params);
    return parseCount((result.rows[0] as CountRow | undefined)?.count);
  } catch {
    return 0;
  }
};

export const ensureVolunteerProfileSchema = async (): Promise<void> => {
  if (!volunteerSchemaReady) {
    volunteerSchemaReady = db
      .query('ALTER TABLE users ADD COLUMN IF NOT EXISTS profile_image_url TEXT')
      .then(() => undefined)
      .catch((error) => {
        volunteerSchemaReady = null;
        throw error;
      });
  }

  await volunteerSchemaReady;
};

export const getVolunteerProfileByUserId = async (userId: number): Promise<VolunteerProfile | null> => {
  await ensureVolunteerProfileSchema();

  const userResult = await db.query(
    `SELECT id, email, full_name, first_name, role, club_name, profile_image_url, interests
     FROM users
     WHERE id = $1`,
    [userId]
  );

  const user = userResult.rows[0] as VolunteerUserRow | undefined;
  if (!user) {
    return null;
  }

  const approvalInterests = await getPreferredInterestRecord(userId);

  const communitiesJoined = await countSafely(
    `SELECT COUNT(*)::text AS count
     FROM community_members
     WHERE user_id = $1`,
    [userId]
  );

  const communitiesFallback = communitiesJoined > 0
    ? communitiesJoined
    : await countSafely(
        `SELECT COUNT(*)::text AS count
         FROM join_requests
         WHERE user_id = $1 AND status = 'approved'`,
        [userId]
      );

  const eventsAttended = await countSafely(
    `SELECT COUNT(*)::text AS count
     FROM event_cards
     WHERE user_id = $1 AND is_deleted = false`,
    [userId]
  );

  return {
    id: user.id,
    userId: user.id,
    name: getVolunteerDisplayName(user),
    email: user.email,
    role: 'Volunteer',
    membership: normalizeText(user.club_name),
    eventsAttended,
    communitiesJoined: communitiesFallback,
    interests: normalizeInterests(approvalInterests?.interests ?? user.interests),
    profileImageUrl: user.profile_image_url,
  };
};

export const updateVolunteerProfileByUserId = async (
  userId: number,
  input: VolunteerProfileUpdateInput
): Promise<VolunteerProfile> => {
  await ensureVolunteerProfileSchema();

  const updates: string[] = [];
  const params: unknown[] = [];

  if (input.fullName !== undefined) {
    const fullName = normalizeText(input.fullName);
    params.push(fullName);
    updates.push(`full_name = $${params.length}`);
  }

  if (input.membership !== undefined) {
    const membership = normalizeText(input.membership);
    params.push(membership);
    updates.push(`club_name = $${params.length}`);
  }

  if (updates.length === 0) {
    throw new Error('NO_FIELDS_TO_UPDATE');
  }

  params.push(userId);

  const updateResult = await db.query(
    `UPDATE users
     SET ${updates.join(', ')}, updated_at = CURRENT_TIMESTAMP
     WHERE id = $${params.length}
     RETURNING id`,
    params
  );

  if (!updateResult.rows[0]) {
    throw new Error('USER_NOT_FOUND');
  }

  const profile = await getVolunteerProfileByUserId(userId);
  if (!profile) {
    throw new Error('USER_NOT_FOUND');
  }

  return profile;
};

export const updateVolunteerInterestsByUserId = async (
  userId: number,
  rawInterests: unknown,
  explicitRole?: string | null
): Promise<VolunteerProfile> => {
  await ensureVolunteerProfileSchema();

  const interests = normalizeInterests(rawInterests);
  const interestsJson = JSON.stringify(interests);

  const client = await db.pool.connect();
  try {
    await client.query('BEGIN');

    const userResult = await client.query(
      'SELECT role FROM users WHERE id = $1 FOR UPDATE',
      [userId]
    );

    const userRole = (userResult.rows[0]?.role as string | undefined) ?? explicitRole ?? 'volunteer';
    const approvalRole = getVolunteerApprovalRole(userRole);

    await client.query(
      `UPDATE users
       SET interests = $1::jsonb, updated_at = CURRENT_TIMESTAMP
       WHERE id = $2`,
      [interestsJson, userId]
    );

    const approvalResult = await client.query(
      `SELECT id
       FROM approval_requests
       WHERE user_id = $1
         AND requested_role IN ('volunteer', 'user')
       ORDER BY
         CASE
           WHEN status = 'approved' THEN 0
           WHEN status = 'pending' THEN 1
           ELSE 2
         END,
         updated_at DESC NULLS LAST,
         created_at DESC,
         id DESC
       LIMIT 1
       FOR UPDATE`,
      [userId]
    );

    const approvalId = approvalResult.rows[0]?.id as number | undefined;

    if (approvalId) {
      await client.query(
        `UPDATE approval_requests
         SET interests = $1::jsonb, updated_at = CURRENT_TIMESTAMP
         WHERE id = $2`,
        [interestsJson, approvalId]
      );
    } else {
      await client.query(
        `INSERT INTO approval_requests (user_id, requested_role, interests, status)
         VALUES ($1, $2, $3::jsonb, 'approved')`,
        [userId, approvalRole, interestsJson]
      );
    }

    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }

  const profile = await getVolunteerProfileByUserId(userId);
  if (!profile) {
    throw new Error('USER_NOT_FOUND');
  }

  return profile;
};

export const updateVolunteerAvatarByUserId = async (
  userId: number,
  avatarUrl: string
): Promise<VolunteerProfile> => {
  await ensureVolunteerProfileSchema();

  const result = await db.query(
    `UPDATE users
     SET profile_image_url = $1, updated_at = CURRENT_TIMESTAMP
     WHERE id = $2
     RETURNING id`,
    [avatarUrl, userId]
  );

  if (!result.rows[0]) {
    throw new Error('USER_NOT_FOUND');
  }

  const profile = await getVolunteerProfileByUserId(userId);
  if (!profile) {
    throw new Error('USER_NOT_FOUND');
  }

  return profile;
};

export const isVolunteerRole = (role: string | null | undefined): boolean => {
  return isVolunteerLikeRole(role);
};
