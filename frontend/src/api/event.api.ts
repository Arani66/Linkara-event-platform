// src/api/event.api.ts
import apiClient from './client';

export interface Event {
  id: number;
  community_id: number;
  community_name?: string;
  title: string;
  description: string;
  event_date: string; // YYYY-MM-DD
  event_time: string; // HH:MM:SS
  registration_deadline?: string;
  sponsor_name?: string;
  image_url?: string;
  is_public: boolean;
  requires_registration: boolean;
  max_participants?: number;
  pinned: boolean;
  status: 'upcoming' | 'registration_closed' | 'today' | 'completed' | 'cancelled';
  created_at: string;
  updated_at: string;
  posts_count?: number;
}

export const eventAPI = {
  // Get all events (filtered)
  getAll: async (filters?: {
    is_public?: boolean;
    status?: string;
    search?: string;
  }): Promise<Event[]> => {
    const response = await apiClient.get('/events', { params: filters });
    return response.data;
  },

  // Get single event
  getById: async (id: number): Promise<Event> => {
    const response = await apiClient.get(`/events/${id}`);
    return response.data;
  },

  // Get public events (for volunteers)
  getPublic: async (filters?: {
    search?: string;
  }): Promise<Event[]> => {
    const response = await apiClient.get('/events/public', { params: filters });
    return response.data;
  },

  // Community Admin - Delete event
  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/events/${id}`);
  },

  // Community Admin - Pin/Unpin event
  togglePin: async (id: number): Promise<Event> => {
    const response = await apiClient.put(`/events/${id}/pin`);
    return response.data;
  },

  // Get posts linked to event
  getPosts: async (id: number): Promise<any[]> => {
    const response = await apiClient.get(`/events/${id}/posts`);
    return response.data;
  },

  // Update event status (auto-called by cron, can also be manual)
  updateStatus: async (id: number, status: Event['status']): Promise<Event> => {
    const response = await apiClient.put(`/events/${id}/status`, { status });
    return response.data;
  },
};