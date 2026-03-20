// src/api/meeting.api.ts
import apiClient from './client';

type ApiListResponse<T> = {
  success?: boolean;
  data?: T[];
};

export interface Meeting {
  id: number;
  sponsor_id: number;
  community_admin_id: number;
  community_id: number;
  community_name?: string;
  sponsor_name?: string;
  admin_name?: string;
  title: string;
  description?: string;
  meeting_date: string; // YYYY-MM-DD
  start_time: string; // HH:MM:SS
  end_time: string; // HH:MM:SS
  meet_link?: string;
  status: 'pending' | 'confirmed' | 'cancelled';
  created_at: string;
  updated_at: string;
}

export interface TimeSlot {
  start_time: string;
  end_time: string;
  available: boolean;
}

export interface AvailabilitySettings {
  monday?: { start: string; end: string };
  tuesday?: { start: string; end: string };
  wednesday?: { start: string; end: string };
  thursday?: { start: string; end: string };
  friday?: { start: string; end: string };
  saturday?: { start: string; end: string };
  sunday?: { start: string; end: string };
  meeting_duration: number; // minutes
  buffer_time: number; // minutes
}

export const meetingAPI = {
  // ===== SPONSOR APIs =====

  // Book meeting
  book: async (data: {
    community_admin_id: number;
    community_id: number;
    title: string;
    description?: string;
    meeting_date: string;
    start_time: string;
    end_time: string;
  }): Promise<Meeting> => {
    const response = await apiClient.post('/meetings', data);
    return response.data;
  },

  // Get sponsor's meetings
  getMy: async (filters?: {
    status?: string;
    date?: string;
  }): Promise<Meeting[]> => {
    const response = await apiClient.get('/meetings', { params: filters });
    return Array.isArray(response.data)
      ? response.data
      : ((response.data as ApiListResponse<Meeting>)?.data || []);
  },

  // Cancel meeting (sponsor)
  cancel: async (id: number): Promise<Meeting> => {
    const response = await apiClient.put(`/meetings/${id}/cancel`);
    return response.data;
  },

  // Get available time slots for a specific admin on a specific date
  getAvailability: async (adminId: number, date: string): Promise<TimeSlot[]> => {
    const response = await apiClient.get(`/meetings/availability/${adminId}/${date}`);
    return response.data;
  },

  // ===== COMMUNITY ADMIN APIs =====

  // Get booked meetings (admin view)
  getBooked: async (filters?: {
    status?: string;
    date?: string;
  }): Promise<Meeting[]> => {
    const response = await apiClient.get('/meetings/booked', { params: filters });
    return Array.isArray(response.data)
      ? response.data
      : ((response.data as ApiListResponse<Meeting>)?.data || []);
  },

  // Confirm meeting (admin)
  confirm: async (id: number): Promise<Meeting> => {
    const response = await apiClient.put(`/meetings/${id}/confirm`);
    return response.data;
  },

  // Set availability settings (admin)
  setAvailability: async (settings: AvailabilitySettings): Promise<AvailabilitySettings> => {
    const response = await apiClient.put('/meetings/settings', settings);
    return response.data;
  },

  // Get availability settings (admin)
  getSettings: async (): Promise<AvailabilitySettings> => {
    const response = await apiClient.get('/meetings/settings');
    return response.data;
  },

  // ===== SHARED APIs =====

  // Get meeting by ID
  getById: async (id: number): Promise<Meeting> => {
    const response = await apiClient.get(`/meetings/${id}`);
    return response.data;
  },
};