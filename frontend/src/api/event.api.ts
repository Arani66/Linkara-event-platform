// src/api/event.api.ts
import apiClient from './client';

export interface Event {
  id: number;
  community_id: number;
  community_name?: string;
  title: string;
  description: string;
  image_url?: string;
  is_public: boolean;
  created_at: string;
  updated_at: string;
}

export const eventAPI = {
  // Get all events (filtered)
  getAll: async (filters?: {
    is_public?: boolean;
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

  // CREATE EVENT
  create: async (data: {
    title: string;
    description: string;
    is_public: boolean;
    image?: File;
  }): Promise<Event> => {
    const formData = new FormData();
    formData.append('title', data.title);
    formData.append('description', data.description);
    formData.append('is_public', String(data.is_public));
    if (data.image) formData.append('image', data.image);

    const response = await apiClient.post('/events', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    
    return response.data || response;
  },

  // UPDATE EVENT
  update: async (id: number, data: {
    title?: string;
    description?: string;
    is_public?: boolean;
    image?: File;
  }): Promise<Event> => {
    const formData = new FormData();
    if (data.title) formData.append('title', data.title);
    if (data.description) formData.append('description', data.description);
    if (data.is_public !== undefined) formData.append('is_public', String(data.is_public));
    if (data.image) formData.append('image', data.image);

    const response = await apiClient.put(`/events/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    
    return response.data || response;
  },

  // DELETE EVENT
  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/events/${id}`);
  },
};