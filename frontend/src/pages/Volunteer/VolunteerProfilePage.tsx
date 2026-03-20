import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Divider,
  Grid,
  IconButton,
  InputAdornment,
  Stack,
  TextField,
  Typography,
  useTheme,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import SearchIcon from '@mui/icons-material/Search';
import { alpha } from '@mui/material/styles';
import { useNavigate } from 'react-router-dom';
import VolunteerProfileCard from '../../components/Volunteer/VolunteerProfileCard';
import VolunteerInterestsSection from '../../components/Volunteer/VolunteerInterestsSection';
import VolunteerModal from '../../components/Volunteer/VolunteerModal';
import { volunteerProfileAPI, type VolunteerProfile } from '../../api/volunteerProfile.api';

const DEFAULT_INTEREST_OPTIONS = [
  'Technology',
  'Web Development',
  'Machine Learning',
  'AI',
  'Cyber Security',
  'Hackathons',
  'Mobile Apps',
  'Cloud Computing',
  'Robotics',
  'UI/UX Design',
  'Business',
  'Finance',
  'Entrepreneurship',
  'Public Speaking',
  'Environment',
  'Social Impact',
  'Sports',
  'Music',
  'Art',
  'Photography',
];

const normalizeInterestList = (items: string[]) => {
  const seen = new Set<string>();
  return items
    .map((item) => item.trim())
    .filter(Boolean)
    .filter((item) => {
      const key = item.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
};

export default function VolunteerProfilePage() {
  const theme = useTheme();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<VolunteerProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [interestsModalOpen, setInterestsModalOpen] = useState(false);
  const [photoModalOpen, setPhotoModalOpen] = useState(false);

  const [draftName, setDraftName] = useState('');
  const [draftMembership, setDraftMembership] = useState('');
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [interestSearch, setInterestSearch] = useState('');
  const [customInterest, setCustomInterest] = useState('');
  const [selectedPhoto, setSelectedPhoto] = useState<File | null>(null);

  const [savingProfile, setSavingProfile] = useState(false);
  const [savingInterests, setSavingInterests] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [avatarVersion, setAvatarVersion] = useState(0);

  const uploadsBaseUrl = (import.meta.env.VITE_API_URL || '/api').replace(/\/api\/?$/, '');

  const profileImageSrc = useMemo(() => {
    if (!profile?.profileImageUrl) return null;
    const baseUrl = profile.profileImageUrl.startsWith('http')
      ? profile.profileImageUrl
      : `${uploadsBaseUrl}${profile.profileImageUrl}`;
    const separator = baseUrl.includes('?') ? '&' : '?';
    return `${baseUrl}${separator}v=${avatarVersion}`;
  }, [profile?.profileImageUrl, uploadsBaseUrl, avatarVersion]);

  const availableInterests = useMemo(() => {
    const fromProfile = profile?.interests || [];
    return normalizeInterestList([...DEFAULT_INTEREST_OPTIONS, ...fromProfile, ...selectedInterests]);
  }, [profile?.interests, selectedInterests]);

  const filteredInterestOptions = useMemo(() => {
    const query = interestSearch.trim().toLowerCase();
    if (!query) return availableInterests;
    return availableInterests.filter((item) => item.toLowerCase().includes(query));
  }, [availableInterests, interestSearch]);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await volunteerProfileAPI.getVolunteerProfile();
      setProfile(data);
    } catch (apiError: any) {
      setError(apiError?.message || 'Failed to load volunteer profile');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleOpenProfileModal = () => {
    setDraftName(profile?.name || '');
    setDraftMembership(profile?.membership || '');
    setProfileModalOpen(true);
  };

  const handleSaveProfile = async () => {
    const trimmedName = draftName.trim();
    if (!trimmedName) {
      setError('Name is required');
      return;
    }

    try {
      setSavingProfile(true);
      setError(null);

      const updated = await volunteerProfileAPI.updateVolunteerProfile({
        name: trimmedName,
        membership: draftMembership.trim() ? draftMembership.trim() : null,
      });

      setProfile(updated);
      setProfileModalOpen(false);
    } catch (apiError: any) {
      setError(apiError?.message || 'Failed to update volunteer profile');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleOpenInterestsModal = () => {
    setSelectedInterests(profile?.interests || []);
    setInterestSearch('');
    setCustomInterest('');
    setInterestsModalOpen(true);
  };

  const toggleInterest = (interest: string) => {
    setSelectedInterests((prev) => {
      const key = interest.toLowerCase();
      const exists = prev.some((item) => item.toLowerCase() === key);
      return exists ? prev.filter((item) => item.toLowerCase() !== key) : [...prev, interest];
    });
  };

  const handleAddCustomInterest = () => {
    const next = customInterest.trim();
    if (!next) return;

    setSelectedInterests((prev) => normalizeInterestList([...prev, next]));
    setCustomInterest('');
  };

  const handleSaveInterests = async () => {
    try {
      setSavingInterests(true);
      setError(null);

      const updated = await volunteerProfileAPI.updateVolunteerInterests(normalizeInterestList(selectedInterests));
      setProfile(updated);
      setInterestsModalOpen(false);
    } catch (apiError: any) {
      setError(apiError?.message || 'Failed to update interests');
    } finally {
      setSavingInterests(false);
    }
  };

  const handleOpenPhotoModal = () => {
    setSelectedPhoto(null);
    setPhotoModalOpen(true);
  };

  const handleUploadPhoto = async () => {
    if (!selectedPhoto) {
      setError('Please choose an image first');
      return;
    }

    try {
      setUploadingPhoto(true);
      setError(null);

      await volunteerProfileAPI.updateVolunteerAvatar(selectedPhoto);
      const refreshed = await volunteerProfileAPI.getVolunteerProfile();
      setProfile(refreshed);
      setAvatarVersion(Date.now());
      setPhotoModalOpen(false);
    } catch (apiError: any) {
      setError(apiError?.message || 'Failed to update profile image');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleClose = () => {
    if (window.history.length > 1) {
      navigate(-1);
      return;
    }

    navigate('/user/home');
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        bgcolor: 'background.default',
        color: 'text.primary',
        backgroundImage: `linear-gradient(180deg, ${alpha(theme.palette.primary.main, theme.palette.mode === 'dark' ? 0.2 : 0.06)} 0%, ${alpha(theme.palette.background.default, 0)} 36%)`,
      }}
    >
      <Box
        sx={{
          maxWidth: 1180,
          width: '100%',
          mx: 'auto',
          px: { xs: 2, sm: 3 },
          py: { xs: 2, sm: 3 },
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 2,
            mb: { xs: 2.5, sm: 3.5 },
            borderBottom: '1px solid',
            borderColor: alpha(theme.palette.divider, 0.7),
            pb: { xs: 1.75, sm: 2.25 },
          }}
        >
          <Box>
            <Typography variant="h5" fontWeight={800} sx={{ letterSpacing: 0.2 }}>
              Volunteer Profile
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              Manage your basic details and interests.
            </Typography>
          </Box>
          <IconButton
            aria-label="Close volunteer profile"
            onClick={handleClose}
            sx={{
              border: '1px solid',
              borderColor: alpha(theme.palette.divider, 0.7),
              bgcolor: alpha(theme.palette.background.paper, theme.palette.mode === 'dark' ? 0.75 : 1),
              boxShadow: theme.shadows[1],
              '&:hover': { bgcolor: 'action.hover' },
            }}
          >
            <CloseIcon />
          </IconButton>
        </Box>

        {error ? <Alert severity="error" sx={{ mb: 2.5 }}>{error}</Alert> : null}

        {loading ? (
          <Box sx={{ minHeight: 360, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Stack spacing={2} alignItems="center">
              <CircularProgress />
              <Typography variant="body2" color="text.secondary">
                Loading volunteer profile...
              </Typography>
            </Stack>
          </Box>
        ) : !profile ? (
          <Stack spacing={1.5}>
            <Typography variant="h6">Volunteer profile unavailable</Typography>
            <Typography variant="body2" color="text.secondary">
              We could not find your profile details.
            </Typography>
            <Box>
              <Button variant="contained" onClick={fetchProfile}>Retry</Button>
            </Box>
          </Stack>
        ) : (
          <Grid container spacing={{ xs: 2, sm: 3 }} alignItems="flex-start">
            <Grid size={{ xs: 12, md: 4 }}>
              <VolunteerProfileCard
                name={profile.name}
                email={profile.email}
                roleLabel={profile.role}
                communitiesJoined={profile.communitiesJoined}
                profileImageUrl={profileImageSrc}
                onEditProfile={handleOpenProfileModal}
                onEditImage={handleOpenPhotoModal}
              />
            </Grid>

            <Grid size={{ xs: 12, md: 8 }}>
              <VolunteerInterestsSection
                interests={profile.interests}
                onEditInterests={handleOpenInterestsModal}
              />
            </Grid>
          </Grid>
        )}
      </Box>

      <VolunteerModal
        title="Edit Volunteer Profile"
        open={profileModalOpen}
        onClose={() => setProfileModalOpen(false)}
        footer={
          <>
            <Button onClick={() => setProfileModalOpen(false)} color="inherit">
              Cancel
            </Button>
            <Button onClick={handleSaveProfile} variant="contained" disabled={savingProfile}>
              {savingProfile ? 'Saving...' : 'Save Profile'}
            </Button>
          </>
        }
      >
        <Stack spacing={2}>
          <TextField
            label="Name"
            value={draftName}
            onChange={(event) => setDraftName(event.target.value)}
            fullWidth
            required
          />
          <TextField
            label="Membership"
            value={draftMembership}
            onChange={(event) => setDraftMembership(event.target.value)}
            fullWidth
            placeholder="IEEE member"
          />
        </Stack>
      </VolunteerModal>

      <VolunteerModal
        title="Edit Interests"
        open={interestsModalOpen}
        onClose={() => setInterestsModalOpen(false)}
        footer={
          <>
            <Button onClick={() => setInterestsModalOpen(false)} color="inherit">
              Cancel
            </Button>
            <Button onClick={handleSaveInterests} variant="contained" disabled={savingInterests}>
              {savingInterests ? 'Saving...' : 'Save Interests'}
            </Button>
          </>
        }
      >
        <Stack spacing={2}>
          <Typography variant="body2" color="text.secondary">
            Select interests that best match your profile. Tap again to remove any selected interest.
          </Typography>

          <TextField
            value={interestSearch}
            onChange={(event) => setInterestSearch(event.target.value)}
            placeholder="Search interests"
            size="small"
            fullWidth
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon fontSize="small" />
                </InputAdornment>
              ),
            }}
          />

          <Box
            sx={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 1,
              maxHeight: 260,
              overflowY: 'auto',
              p: 1,
              border: '1px solid',
              borderColor: alpha(theme.palette.divider, 0.8),
              borderRadius: 2,
              bgcolor: alpha(theme.palette.background.paper, theme.palette.mode === 'dark' ? 0.72 : 0.95),
            }}
          >
            {filteredInterestOptions.map((interest) => {
              const isSelected = selectedInterests.some((item) => item.toLowerCase() === interest.toLowerCase());
              return (
                <Button
                  key={interest}
                  size="small"
                  variant={isSelected ? 'contained' : 'outlined'}
                  color={isSelected ? 'primary' : 'inherit'}
                  onClick={() => toggleInterest(interest)}
                  sx={{ borderRadius: 999, px: 1.5, py: 0.4, textTransform: 'none' }}
                >
                  {interest}
                </Button>
              );
            })}

            {filteredInterestOptions.length === 0 && (
              <Typography variant="body2" color="text.secondary" sx={{ p: 0.5 }}>
                No matching interests found.
              </Typography>
            )}
          </Box>

          <Divider />

          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.2}>
            <TextField
              value={customInterest}
              onChange={(event) => setCustomInterest(event.target.value)}
              placeholder="Add custom interest"
              size="small"
              fullWidth
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault();
                  handleAddCustomInterest();
                }
              }}
            />
            <Button
              onClick={handleAddCustomInterest}
              variant="outlined"
              sx={{ minWidth: { sm: 140 } }}
              disabled={!customInterest.trim()}
            >
              Add
            </Button>
          </Stack>
        </Stack>
      </VolunteerModal>

      <VolunteerModal
        title="Update Profile Picture"
        open={photoModalOpen}
        onClose={() => setPhotoModalOpen(false)}
        footer={
          <>
            <Button onClick={() => setPhotoModalOpen(false)} color="inherit">
              Cancel
            </Button>
            <Button onClick={handleUploadPhoto} variant="contained" disabled={!selectedPhoto || uploadingPhoto}>
              {uploadingPhoto ? 'Uploading...' : 'Upload'}
            </Button>
          </>
        }
      >
        <Stack spacing={1.25}>
          <Typography variant="body2" color="text.secondary">
            Choose a new image for your profile picture.
          </Typography>
          <input
            type="file"
            accept="image/*"
            onChange={(event) => setSelectedPhoto(event.target.files?.[0] || null)}
          />
        </Stack>
      </VolunteerModal>
    </Box>
  );
}
