import apiClient from './client';
import { syncStoredUser } from './auth.api';

export interface BookmarkedEvent {
  id: number;
  title: string;
  description: string;
  eventDate: string | null;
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

export interface UpdateVolunteerProfilePayload {
  name?: string;
  membership?: string | null;
}

type ProfileResponse = {
  success: boolean;
  data: VolunteerProfile;
};

type UpdateProfileResponse = {
  success: boolean;
  data: VolunteerProfile;
  message?: string;
};

type UpdateInterestsResponse = {
  success: boolean;
  data: VolunteerProfile;
  message?: string;
};

export const volunteerProfileAPI = {
  getVolunteerProfile: async (): Promise<VolunteerProfile> => {
    const response: ProfileResponse = await apiClient.get('/volunteer-profile');
    return response.data;
  },

  updateVolunteerProfile: async (payload: UpdateVolunteerProfilePayload): Promise<VolunteerProfile> => {
    const response: UpdateProfileResponse = await apiClient.put('/volunteer-profile', payload);
    return response.data;
  },

  updateVolunteerInterests: async (interests: string[]): Promise<VolunteerProfile> => {
    const response: UpdateInterestsResponse = await apiClient.put('/volunteer-profile/interests', { interests });
    return response.data;
  },

  updateVolunteerAvatar: async (file: File): Promise<VolunteerProfile> => {
    const formData = new FormData();
    formData.append('image', file);
    const response: UpdateProfileResponse = await apiClient.post('/volunteer-profile/avatar', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });

    if (response.data?.profileImageUrl) {
      syncStoredUser({ profile_image_url: response.data.profileImageUrl });
    }

    return response.data;
  },

  // Backward-compatible aliases
  getMyProfile: async (): Promise<VolunteerProfile> => volunteerProfileAPI.getVolunteerProfile(),
  updateMyProfile: async (payload: UpdateVolunteerProfilePayload): Promise<VolunteerProfile> =>
    volunteerProfileAPI.updateVolunteerProfile(payload),
  uploadProfilePhoto: async (file: File): Promise<VolunteerProfile> => volunteerProfileAPI.updateVolunteerAvatar(file),
};
