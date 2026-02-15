// src/api/post.api.ts
import apiClient from './client';

export interface Post {
  id: number;
  community_id: number;
  community_name?: string;
  caption: string;
  description?: string;
  image_url?: string;
  created_at: string;
  updated_at: string;
}

export const postAPI = {
  // Get all posts (filtered)
  getAll: async (filters?: {
    community_id?: number;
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

  // CREATE POST
  create: async (data: {
    caption: string;
    description?: string;
    image?: File;
  }): Promise<Post> => {
    const formData = new FormData();
    formData.append('caption', data.caption);
    if (data.description) formData.append('description', data.description);
    if (data.image) formData.append('image', data.image);

    const response = await apiClient.post('/posts', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    
    return response.data || response;
  },

  // UPDATE POST
  update: async (id: number, data: {
    caption?: string;
    description?: string;
    image?: File;
  }): Promise<Post> => {
    const formData = new FormData();
    if (data.caption) formData.append('caption', data.caption);
    if (data.description !== undefined) formData.append('description', data.description);
    if (data.image) formData.append('image', data.image);

    const response = await apiClient.put(`/posts/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    
    return response.data || response;
  },

  // DELETE POST
  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/posts/${id}`);
  },
};