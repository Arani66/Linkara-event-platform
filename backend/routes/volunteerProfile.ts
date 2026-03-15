import { Router, Response } from 'express';
import { authenticate, AuthRequest } from '../middleware/auth';
import { upload } from '../middleware/upload';
import {
  getVolunteerProfileByUserId,
  isVolunteerRole,
  updateVolunteerAvatarByUserId,
  updateVolunteerInterestsByUserId,
  updateVolunteerProfileByUserId,
  type VolunteerProfileUpdateInput,
} from '../services/volunteerProfile.service';

const router = Router();

type VolunteerProfileBody = {
  name?: unknown;
  fullName?: unknown;
  full_name?: unknown;
  membership?: unknown;
  clubName?: unknown;
  club_name?: unknown;
  interests?: unknown;
};

const hasOwn = (source: object, key: string): boolean =>
  Object.prototype.hasOwnProperty.call(source, key);

const normalizeOptionalText = (value: unknown): string | null | undefined => {
  if (value === undefined) return undefined;
  if (value === null) return null;
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
};

const readBasicProfileInput = (body: VolunteerProfileBody): VolunteerProfileUpdateInput => {
  const input: VolunteerProfileUpdateInput = {};

  const hasName = hasOwn(body, 'name') || hasOwn(body, 'fullName') || hasOwn(body, 'full_name');
  if (hasName) {
    input.fullName = normalizeOptionalText(body.fullName ?? body.full_name ?? body.name) ?? '';
  }

  const hasMembership = hasOwn(body, 'membership') || hasOwn(body, 'clubName') || hasOwn(body, 'club_name');
  if (hasMembership) {
    input.membership = normalizeOptionalText(body.membership ?? body.clubName ?? body.club_name) ?? null;
  }

  return input;
};

const hasProfileFields = (input: VolunteerProfileUpdateInput): boolean => {
  return input.fullName !== undefined || input.membership !== undefined;
};

const getAuthenticatedVolunteerId = (req: AuthRequest, res: Response): number | null => {
  if (!req.user) {
    res.status(401).json({ error: 'Unauthorized' });
    return null;
  }

  if (!isVolunteerRole(req.user.role) && !req.user.isAdmin) {
    res.status(403).json({ error: 'This endpoint is only available for volunteer accounts' });
    return null;
  }

  return req.user.id;
};

const handleGetProfile = async (req: AuthRequest, res: Response) => {
  try {
    const userId = getAuthenticatedVolunteerId(req, res);
    if (!userId) return;

    const profile = await getVolunteerProfileByUserId(userId);
    if (!profile) {
      return res.status(404).json({ error: 'Volunteer profile not found' });
    }

    return res.json({
      success: true,
      data: profile,
    });
  } catch (error) {
    console.error('Failed to load volunteer profile:', error);
    return res.status(500).json({ error: 'Failed to load volunteer profile' });
  }
};

router.get('/', authenticate, handleGetProfile);
router.get('/me', authenticate, handleGetProfile);

router.put('/', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const userId = getAuthenticatedVolunteerId(req, res);
    if (!userId) return;

    const body = (req.body || {}) as VolunteerProfileBody;
    const input = readBasicProfileInput(body);

    if (!hasProfileFields(input)) {
      return res.status(400).json({ error: 'No basic profile fields provided for update' });
    }

    const profile = await updateVolunteerProfileByUserId(userId, input);

    return res.json({
      success: true,
      data: profile,
      message: 'Volunteer profile updated successfully',
    });
  } catch (error) {
    if (error instanceof Error && error.message === 'NO_FIELDS_TO_UPDATE') {
      return res.status(400).json({ error: 'No basic profile fields provided for update' });
    }

    if (error instanceof Error && error.message === 'USER_NOT_FOUND') {
      return res.status(404).json({ error: 'Volunteer profile not found' });
    }

    console.error('Failed to update volunteer profile:', error);
    return res.status(500).json({ error: 'Failed to update volunteer profile' });
  }
});

router.put('/interests', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const userId = getAuthenticatedVolunteerId(req, res);
    if (!userId) return;

    const interests = req.body?.interests;
    if (!Array.isArray(interests)) {
      return res.status(400).json({ error: 'interests must be an array of strings' });
    }

    const profile = await updateVolunteerInterestsByUserId(userId, interests, req.user?.role);

    return res.json({
      success: true,
      data: profile,
      message: 'Volunteer interests updated successfully',
    });
  } catch (error) {
    if (error instanceof Error && error.message === 'USER_NOT_FOUND') {
      return res.status(404).json({ error: 'Volunteer profile not found' });
    }

    console.error('Failed to update volunteer interests:', error);
    return res.status(500).json({ error: 'Failed to update volunteer interests' });
  }
});

// Backward-compatible alias. Supports both basic fields and interests.
router.put('/me', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const userId = getAuthenticatedVolunteerId(req, res);
    if (!userId) return;

    const body = (req.body || {}) as VolunteerProfileBody;
    const input = readBasicProfileInput(body);
    const hasInterests = Array.isArray(body.interests);

    if (!hasProfileFields(input) && !hasInterests) {
      return res.status(400).json({ error: 'No fields provided for update' });
    }

    let profile = await getVolunteerProfileByUserId(userId);
    if (!profile) {
      return res.status(404).json({ error: 'Volunteer profile not found' });
    }

    if (hasProfileFields(input)) {
      profile = await updateVolunteerProfileByUserId(userId, input);
    }

    if (hasInterests) {
      profile = await updateVolunteerInterestsByUserId(userId, body.interests, req.user?.role);
    }

    return res.json({
      success: true,
      data: profile,
      message: 'Volunteer profile updated successfully',
    });
  } catch (error) {
    if (error instanceof Error && error.message === 'NO_FIELDS_TO_UPDATE') {
      return res.status(400).json({ error: 'No fields provided for update' });
    }

    if (error instanceof Error && error.message === 'USER_NOT_FOUND') {
      return res.status(404).json({ error: 'Volunteer profile not found' });
    }

    console.error('Failed to update volunteer profile:', error);
    return res.status(500).json({ error: 'Failed to update volunteer profile' });
  }
});

const handlePhotoUpdate = async (req: AuthRequest, res: Response) => {
  try {
    const userId = getAuthenticatedVolunteerId(req, res);
    if (!userId) return;

    if (!req.file) {
      return res.status(400).json({ error: 'Profile image file is required' });
    }

    const profileImageUrl = `/uploads/profiles/${req.file.filename}`;
    const profile = await updateVolunteerAvatarByUserId(userId, profileImageUrl);

    return res.json({
      success: true,
      data: profile,
      message: 'Profile image updated successfully',
    });
  } catch (error) {
    if (error instanceof Error && error.message === 'USER_NOT_FOUND') {
      return res.status(404).json({ error: 'Volunteer profile not found' });
    }

    console.error('Failed to update volunteer profile photo:', error);
    return res.status(500).json({ error: 'Failed to update volunteer profile photo' });
  }
};

router.put('/me/photo', authenticate, upload.single('image'), handlePhotoUpdate);
router.post('/avatar', authenticate, upload.single('image'), handlePhotoUpdate);

export default router;
