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
  profile_image_url?: string | null;
  joined_at: string;
}

export interface EventItem {
  id: number;
  heading: string;
  event_date: string;
  event_time: string;
  location: string;
  access_type: string;
  category: string;
  description?: string;
  image_urls: string[];
  document_urls: string[];
  created_at: string;
}

export interface PostItem {
  id: number;
  caption: string;
  label?: string;
  link?: string;
  image_urls: string[];
  document_urls: string[];
  created_at: string;
}

export interface FeedItem {
  type: 'event' | 'post';
  data: EventItem | PostItem;
}

export const communityAPI = {

  getAll: async (): Promise<Community[]> => {
    const response = await apiClient.get('/communities');
    return response.data;
  },

  getById: async (id: number): Promise<Community> => {
    const response = await apiClient.get(`/communities/${id}`);
    return response.data;
  },

  getStats: async (id?: number): Promise<CommunityStats> => {
    const url = '/communities/stats';
    const response = await apiClient.get(url, { params: id ? { community_id: id } : undefined });
    return response.data;
  },

  getMembers: async (id?: number): Promise<CommunityMember[]> => {
    const url = '/communities/members';
    const response = await apiClient.get(url, { params: id ? { community_id: id } : undefined });
    return response.data;
  },

  // Remove a member from community
  removeMember: async (userId: number, communityId?: number): Promise<void> => {
    await apiClient.delete(`/communities/members/${userId}`, {
      params: communityId ? { community_id: communityId } : undefined,
    });
  },

  // Get community feed with full mapping to EventItem/PostItem
  getFeed: async (
    id?: number,
    filters?: {
      search?: string;
      type?: 'all' | 'events' | 'posts';
    }
  ): Promise<{ events: EventItem[]; posts: PostItem[] }> => {
    const url = '/communities/feed';
    const params: {
      search?: string;
      type?: 'all' | 'events' | 'posts';
      community_id?: number;
    } = { ...filters };
    if (id) {
      params.community_id = id;
    }
    const response = await apiClient.get(url, { params });
    console.log("RAW API RESPONSE:", JSON.stringify(response.data));
    const feed = response.data;
    console.log("FEED VARIABLE:", JSON.stringify(feed));

    if (!feed) {
      return { events: [], posts: [] };
    }

    const events: EventItem[] =
      feed.events?.map((e: any) => ({
        id: e.id,
        heading: e.heading || e.title,
        event_date: e.event_date,
        event_time: e.event_time,
        location: e.location,
        access_type: e.access_type,
        category: e.category,
        description: e.description,
        image_urls: e.image_urls || (e.image_url ? [e.image_url] : []),
        document_urls: e.document_urls || [],
        created_at: e.created_at,
      })) || [];

    const posts: PostItem[] =
      feed.posts?.map((p: any) => ({
        id: p.id,
        heading: p.heading,
        caption: p.caption,
        label: p.label,
        link: p.link,
        image_urls: p.image_urls || (p.image_url ? [p.image_url] : []),
        document_urls: p.document_urls || [],
        created_at: p.created_at,
      })) || [];

    return { events, posts };
  },

  // Update community
  update: async (id: number, formData: FormData): Promise<Community> => {
    const response = await apiClient.put(`/communities/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  // Delete community (admin only)
  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/communities/${id}`);
  },

  // Leave a community
  leaveCommunity: async (communityId: number) => {
    const response = await apiClient.delete(`/communities/${communityId}/leave`);
    return response.data;
  },

};
