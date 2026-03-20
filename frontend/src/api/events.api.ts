import apiClient from './client';

export interface EventItem {
  id: number;
  heading: string;
  event_date: string;
  event_time?: string;
  location?: string;
  access_type: string;
  category?: string;
  description?: string;
  image_urls: string[];
  community_id: number;
  community_name?: string;
  created_at: string;
  field_name?: string; // ✅ new
  field_link?: string; // ✅ new
}

export const eventsAPI = {

  // Get all events for main admin across all communities
  getAdminAllEvents: async (): Promise<EventItem[]> => {
    const response = await apiClient.get('/events1/admin/all');
    return response?.data || [];
  },

  // Get suggested events via collaborative filtering
  getSuggestedEvents: async (): Promise<EventItem[]> => {
    const response = await apiClient.get('/events1/suggested');
    return response.data || [];
  },

  // Mark interest in an event
  markInterest: async (eventId: number): Promise<void> => {
    await apiClient.post(`/events1/${eventId}/register`);
  },

  // Remove interest from an event
  removeInterest: async (eventId: number): Promise<void> => {
    await apiClient.delete(`/events1/${eventId}/register`);
  },

};