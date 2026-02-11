// src/api/post.api.ts
import apiClient from './client';

export interface Post {
  id: number;
  community_id: number;
  community_name?: string;
  event_id?: number;
  event_name?: string;
  event_date?: string;
  is_event_public?: boolean;
  caption: string;
  link?: string;
  hashtags?: string[];
  image_url?: string;
  created_at: string;
  updated_at: string;
}

export const postAPI = {
  // Get all posts (filtered)
  getAll: async (filters?: {
    community_id?: number;
    event_id?: number;
    search?: string;
  }): Promise<Post[]> => {
    const response = await apiClient.get('/posts', { params: filters });
    return response.data;
  },

  // Get single post
  getById: async (id: number): Promise<Post> => {
    const response = await apiClient.get(`/posts/${id}`);
    return response.data;
  },

  // NOTE: Create, Update, Delete are handled by your teammate
  // These are here for reference/future use
  
  // Create post (your teammate's responsibility)
  // create: async (data, imageFile?) => { ... },

  // Update post (your teammate's responsibility)
  // update: async (id, data, imageFile?) => { ... },

  // Delete post (your teammate's responsibility)
  // delete: async (id) => { ... },
};