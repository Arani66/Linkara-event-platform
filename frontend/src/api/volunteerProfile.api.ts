import apiClient from './client';

export interface BookmarkedEvent {
  id: number;
  title: string;
  description: string;
  eventDate: string | null;
}

export interface VolunteerProfile {
  id: number;
  fullName: string;
  roleLabel: string;
  membershipLabel: string;
  eventsAttended: number;
  communitiesJoined: number;
  interests: string[];
  profileImageUrl?: string | null;
  bookmarkedEvents: BookmarkedEvent[];
}

export interface UpdateVolunteerProfilePayload {
  full_name?: string;
  club_name?: string;
  interests?: string[];
}

type ProfileResponse = {
  success: boolean;
  data: VolunteerProfile;
};

type UpdateProfileResponse = {
  success: boolean;
  data: {
    id: number;
    fullName: string;
    membershipLabel: string;
    interests: string[];
  };
  message?: string;
};

type UpdatePhotoResponse = {
  success: boolean;
  data: {
    id: number;
    profileImageUrl: string;
  };
  message?: string;
};

export const volunteerProfileAPI = {
  getMyProfile: async (): Promise<VolunteerProfile> => {
    const response: ProfileResponse = await apiClient.get('/volunteer-profile/me');
    return response.data;
  },

  updateMyProfile: async (payload: UpdateVolunteerProfilePayload): Promise<UpdateProfileResponse['data']> => {
    const response: UpdateProfileResponse = await apiClient.put('/volunteer-profile/me', payload);
    return response.data;
  },

  addBookmark: async (payload: {
    title: string;
    description?: string;
    event_date?: string;
  }): Promise<BookmarkedEvent> => {
    const response: { success: boolean; data: BookmarkedEvent } = await apiClient.post('/volunteer-profile/bookmarks', payload);
    return response.data;
  },

  removeBookmark: async (bookmarkId: number): Promise<void> => {
    await apiClient.delete(`/volunteer-profile/bookmarks/${bookmarkId}`);
  },

  uploadProfilePhoto: async (file: File): Promise<UpdatePhotoResponse['data']> => {
    const formData = new FormData();
    formData.append('image', file);
    const response: UpdatePhotoResponse = await apiClient.put('/volunteer-profile/me/photo', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },
};
