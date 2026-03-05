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

// New FeedItem types for your updated tables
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
  // Get all communities
  getAll: async (): Promise<Community[]> => {
    const response = await apiClient.get('/communities');
    return response.data;
  },

  getById: async (id: number): Promise<Community> => {
    const response = await apiClient.get(`/communities/${id}`);
    return response.data;
  },

  getStats: async (id?: number): Promise<CommunityStats> => {
    const url = id ? `/communities/${id}/stats` : '/communities/stats';
    const response = await apiClient.get(url);
    return response.data;
  },

  getMembers: async (id?: number): Promise<CommunityMember[]> => {
    const url = id ? `/communities/${id}/members` : '/communities/members';
    const response = await apiClient.get(url);
    return response.data;
  },

<<<<<<< HEAD
  // Updated getFeed to map to new EventItem/PostItem
  getFeed: async (
  id?: number,
  filters?: {
=======
  // ✅ NEW: Remove a member from community
  removeMember: async (userId: number): Promise<void> => {
    await apiClient.delete(`/communities/members/${userId}`);
  },

  // Get community feed (events + posts)
  getFeed: async (id?: number, filters?: {
>>>>>>> main
    search?: string;
    type?: 'all' | 'events' | 'posts';
  }
): Promise<{ events: EventItem[]; posts: PostItem[] }> => {
  const url = id
    ? `/communities/${id}/feed`
    : '/communities/feed';

  const response = await apiClient.get(url, { params: filters });
  console.log("RAW API RESPONSE:", JSON.stringify(response.data));
  // Safely access backend data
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
      image_urls:
        e.image_urls ||
        (e.image_url ? [e.image_url] : []),
      document_urls: e.document_urls || [],
      created_at: e.created_at,
    })) || [];

  const posts: PostItem[] =
    feed.posts?.map((p: any) => ({
      id: p.id,
      caption: p.caption,
      label: p.label,
      link: p.link,
      image_urls:
        p.image_urls ||
        (p.image_url ? [p.image_url] : []),
      document_urls: p.document_urls || [],
      created_at: p.created_at,
    })) || [];

<<<<<<< HEAD
  return { events, posts };
},
};
=======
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
>>>>>>> main
