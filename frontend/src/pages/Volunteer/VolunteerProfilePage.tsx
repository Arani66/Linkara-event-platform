import { useEffect, useMemo, useState } from 'react';
import TopBar from '../../components/Topbar';
import VolunteerProfileCard from '../../components/Volunteer/VolunteerProfileCard';
import VolunteerInterestsSection from '../../components/Volunteer/VolunteerInterestsSection';
import VolunteerBookmarkedEvents from '../../components/Volunteer/VolunteerBookmarkedEvents';
import { volunteerProfileAPI, type VolunteerProfile } from '../../api/volunteerProfile.api';
import VolunteerModal from '../../components/Volunteer/VolunteerModal';

const DEFAULT_PROFILE: VolunteerProfile = {
  id: 0,
  fullName: 'Volunteer',
  roleLabel: 'Volunteer',
  membershipLabel: 'IEEE member',
  eventsAttended: 0,
  communitiesJoined: 0,
  interests: [],
  profileImageUrl: null,
  bookmarkedEvents: [],
};

export default function VolunteerProfilePage() {
  const [profile, setProfile] = useState<VolunteerProfile>(DEFAULT_PROFILE);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchText, setSearchText] = useState('');
  const [interestsModalOpen, setInterestsModalOpen] = useState(false);
  const [bookmarksModalOpen, setBookmarksModalOpen] = useState(false);
  const [photoModalOpen, setPhotoModalOpen] = useState(false);
  const [draftInterests, setDraftInterests] = useState('');
  const [selectedPhoto, setSelectedPhoto] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const uploadsBaseUrl = (import.meta.env.VITE_API_URL || 'http://localhost:5001/api').replace(/\/api\/?$/, '');

  const interests = useMemo(() => {
    if (profile.interests.length > 0) {
      return profile.interests;
    }

    return [
      'Web Design',
      'Hackathons',
      'Swimming',
      'Software Developement',
      'Table Tennis',
      'Carom',
      'Machine Learning',
      'Computer Programming',
    ];
  }, [profile.interests]);

  const fetchProfile = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await volunteerProfileAPI.getMyProfile();
      setProfile(data);
    } catch (apiError: any) {
      setError(apiError?.error || 'Failed to load volunteer profile');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleOpenInterestsModal = () => {
    setDraftInterests(interests.join(', '));
    setInterestsModalOpen(true);
  };

  const handleSaveInterests = async () => {
    const nextInterests = draftInterests
      .split(',')
      .map((value) => value.trim())
      .filter(Boolean);

    try {
      setIsSubmitting(true);
      const updated = await volunteerProfileAPI.updateMyProfile({ interests: nextInterests });
      setProfile((prev) => ({
        ...prev,
        interests: updated.interests,
      }));
      setInterestsModalOpen(false);
    } catch (apiError: any) {
      setError(apiError?.error || 'Failed to update interests');
    } finally {
      setIsSubmitting(false);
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
      setIsSubmitting(true);
      const updated = await volunteerProfileAPI.uploadProfilePhoto(selectedPhoto);
      setProfile((prev) => ({
        ...prev,
        profileImageUrl: updated.profileImageUrl,
      }));
      setPhotoModalOpen(false);
    } catch (apiError: any) {
      setError(apiError?.error || 'Failed to update profile image');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRemoveBookmark = async (bookmarkId: number) => {
    try {
      await volunteerProfileAPI.removeBookmark(bookmarkId);
      setProfile((prev) => ({
        ...prev,
        bookmarkedEvents: prev.bookmarkedEvents.filter((event) => event.id !== bookmarkId),
      }));
    } catch (apiError: any) {
      setError(apiError?.error || 'Failed to remove bookmark');
    }
  };

  const handleShowMore = () => setBookmarksModalOpen(true);

  const profileImageSrc = profile.profileImageUrl
    ? profile.profileImageUrl.startsWith('http')
      ? profile.profileImageUrl
      : `${uploadsBaseUrl}${profile.profileImageUrl}`
    : null;

  if (loading) {
    return <div className="min-h-screen bg-[#efefef] flex items-center justify-center text-[#04445F]">Loading profile...</div>;
  }

  return (
    <div className="min-h-screen bg-[#efefef] flex flex-col">
      <TopBar
        searchText={searchText}
        setSearchText={setSearchText}
        onProfileClick={() => window.location.assign('/volunteer/profile')}
        profileRoute="/volunteer/profile"
      />

      <div className="py-8 px-6 md:px-10">
        {error && (
          <div className="max-w-5xl mx-auto mb-4 bg-red-100 text-red-700 border border-red-200 rounded-md px-4 py-3">
            {error}
          </div>
        )}

        <div className="max-w-6xl mx-auto flex flex-col lg:flex-row gap-12">
          <VolunteerProfileCard
            fullName={profile.fullName}
            roleLabel={profile.roleLabel}
            membershipLabel={profile.membershipLabel}
            eventsAttended={profile.eventsAttended}
            communitiesJoined={profile.communitiesJoined}
            profileImageUrl={profileImageSrc}
            onEditImage={handleOpenPhotoModal}
          />

          <div className="flex-1 pt-3">
            <VolunteerInterestsSection interests={interests} onEditInterests={handleOpenInterestsModal} />
            <VolunteerBookmarkedEvents
              events={profile.bookmarkedEvents}
              onRemoveBookmark={handleRemoveBookmark}
              onShowMore={handleShowMore}
            />
          </div>
        </div>
      </div>

      <VolunteerModal
        title="Edit Interests"
        open={interestsModalOpen}
        onClose={() => setInterestsModalOpen(false)}
        footer={
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setInterestsModalOpen(false)}
              className="px-4 py-2 rounded-md border border-slate-300 text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSaveInterests}
              disabled={isSubmitting}
              className="px-4 py-2 rounded-md bg-[#04445F] text-white hover:bg-[#03364d] disabled:opacity-60"
            >
              Save
            </button>
          </div>
        }
      >
        <p className="text-sm text-slate-600 mb-3">Enter interests separated by commas.</p>
        <textarea
          value={draftInterests}
          onChange={(event) => setDraftInterests(event.target.value)}
          rows={6}
          className="w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-[#04445F]"
          placeholder="Web Design, Hackathons, Machine Learning"
        />
      </VolunteerModal>

      <VolunteerModal
        title="All Bookmarked Events"
        open={bookmarksModalOpen}
        onClose={() => setBookmarksModalOpen(false)}
        footer={
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setBookmarksModalOpen(false)}
              className="px-4 py-2 rounded-md bg-[#04445F] text-white hover:bg-[#03364d]"
            >
              Close
            </button>
          </div>
        }
      >
        <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
          {profile.bookmarkedEvents.length === 0 ? (
            <p className="text-sm text-slate-500">No bookmarked events yet.</p>
          ) : (
            profile.bookmarkedEvents.map((event) => (
              <div key={event.id} className="border border-slate-200 rounded-lg px-4 py-3 flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-slate-800">{event.title}</p>
                  <p className="text-sm text-slate-500">{event.description}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleRemoveBookmark(event.id)}
                  className="text-sm text-red-500 hover:text-red-600"
                >
                  Remove
                </button>
              </div>
            ))
          )}
        </div>
      </VolunteerModal>

      <VolunteerModal
        title="Update Profile Picture"
        open={photoModalOpen}
        onClose={() => setPhotoModalOpen(false)}
        footer={
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setPhotoModalOpen(false)}
              className="px-4 py-2 rounded-md border border-slate-300 text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleUploadPhoto}
              disabled={isSubmitting || !selectedPhoto}
              className="px-4 py-2 rounded-md bg-[#04445F] text-white hover:bg-[#03364d] disabled:opacity-60"
            >
              Upload
            </button>
          </div>
        }
      >
        <div className="space-y-3">
          <p className="text-sm text-slate-600">Choose a new image for your profile picture.</p>
          <input
            type="file"
            accept="image/*"
            onChange={(event) => setSelectedPhoto(event.target.files?.[0] || null)}
            className="w-full text-sm"
          />
        </div>
      </VolunteerModal>
    </div>
  );
}
