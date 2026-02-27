// src/api/community.api.ts
import apiClient from './client';

export interface Community {
  id: number;
  name: string;
  description?: string;
  logo_url?: string;
  admin_id: number;
  member_count: number;
  created_at: string;
  updated_at: string;
}

export interface CommunityStats {
  member_count: number;
  posts_count: number;
  events_count: number;
}

export interface CommunityMember {
  id: number;
  full_name: string;
  email: string;
  joined_at: string;
}

export interface FeedItem {
  type: 'event' | 'post';
  data: any;
}

export const communityAPI = {
  // Get all communities (public)
  getAll: async (): Promise<Community[]> => {
    const response = await apiClient.get('/communities');
    return response.data;
  },

  // Get community by ID
  getById: async (id: number): Promise<Community> => {
    const response = await apiClient.get(`/communities/${id}`);
    return response.data;
  },

  // Get community stats
  getStats: async (id?: number): Promise<CommunityStats> => {
    const url = id ? `/communities/${id}/stats` : '/communities/stats';
    const response = await apiClient.get(url);
    return response.data;
  },

  // Get community members
  getMembers: async (id?: number): Promise<CommunityMember[]> => {
    const url = id ? `/communities/${id}/members` : '/communities/members';
    const response = await apiClient.get(url);
    return response.data;
  },

  // ✅ NEW: Remove a member from community
  removeMember: async (userId: number): Promise<void> => {
    await apiClient.delete(`/communities/members/${userId}`);
  },

  // Get community feed (events + posts)
  getFeed: async (id?: number, filters?: {
    search?: string;
    type?: 'all' | 'events' | 'posts';
  }): Promise<{ events: any[]; posts: any[] }> => {
    const url = id ? `/communities/${id}/feed` : '/communities/feed';
    const response = await apiClient.get(url, { params: filters });
    return response.data;
  },

  // Create community (admin only)
  create: async (data: {
    name: string;
    description?: string;
    logo?: File;
  }): Promise<Community> => {
    const formData = new FormData();
    formData.append('name', data.name);
    if (data.description) formData.append('description', data.description);
    if (data.logo) formData.append('logo', data.logo);

    const response = await apiClient.post('/communities', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  // Update community
  update: async (id: number, data: {
    name?: string;
    description?: string;
    logo?: File;
  }): Promise<Community> => {
    const formData = new FormData();
    if (data.name) formData.append('name', data.name);
    if (data.description) formData.append('description', data.description);
    if (data.logo) formData.append('logo', data.logo);

    const response = await apiClient.put(`/communities/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  // Delete community (admin only)
  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/communities/${id}`);
  },

  // Leave a community (users)
  leaveCommunity: async (communityId: number) => {
    // We pass the communityId into the URL just like we did in the backend route
    const response = await apiClient.delete(`/communities/${communityId}/leave`);
    return response.data;
  },
};
