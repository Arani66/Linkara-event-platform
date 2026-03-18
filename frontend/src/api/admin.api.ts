// src/api/admin.api.ts
import apiClient from './client';

export interface PendingUser {
  id: number;
  email: string;
  full_name?: string;
  role: string;
  is_approved: boolean;
  created_at: string;
}

export interface AdminSponsor {
  id: number;
  user_id: number;
  company_name: string;
  tier: string;
  total_sponsored_amount: number;
  events: number;
  people_reached: string;
  logo_url: string | null;
  email: string;
  full_name: string;
}

export const adminAPI = {
  // Get all pending users (platform admin)
  getPendingUsers: async (): Promise<PendingUser[]> => {
    const response = await apiClient.get('/admin/pending-users');
    return response.data;
  },

  // Approve user
  approveUser: async (id: number): Promise<{ success: boolean; message: string }> => {
    const response = await apiClient.put(`/admin/users/${id}/approve`);
    return response.data;
  },

  // Reject user
  rejectUser: async (id: number): Promise<{ success: boolean; message: string }> => {
    const response = await apiClient.put(`/admin/users/${id}/reject`);
    return response.data;
  },

  // Get all users
  getAllUsers: async (): Promise<any[]> => {
    const response = await apiClient.get('/admin/users');
    return response.data;
  },

  // Delete user
  deleteUser: async (id: number): Promise<void> => {
    await apiClient.delete(`/admin/users/${id}`);
  },

  // Get platform stats
  getStats: async (): Promise<{
    total_users: number;
    total_communities: number;
    total_proposals: number;
    total_events: number;
  }> => {
    const response = await apiClient.get('/admin/stats');
    return response.data;
  },

  // Seed default sponsors into DB if they don't exist yet
  seedDefaultSponsors: async (): Promise<{ success: boolean; seeded: number }> => {
    const response = await apiClient.post('/admin/sponsors-public/seed');
    return response as any;
  },

  // Get all sponsors
  getSponsors: async (): Promise<AdminSponsor[]> => {
    const response = await apiClient.get('/admin/sponsors-public');
    // Interceptor already unwrapped to {success, data}, so access .data directly
    return response.data;
  },

  // Update sponsor fields
  updateSponsor: async (id: number, data: {
    total_sponsored_amount?: number;
    events?: number;
    people_reached?: string;
    tier?: string;
  }): Promise<{ success: boolean; data: AdminSponsor; message: string }> => {
    const response = await apiClient.put(`/admin/sponsors-public/${id}`, data);
    // Interceptor already unwrapped to {success, data, message}
    return response as unknown as { success: boolean; data: AdminSponsor; message: string };
  },

  // Create a new sponsor (with optional logo file)
  createSponsor: async (data: FormData): Promise<{ success: boolean; data: AdminSponsor }> => {
    const response = await apiClient.post('/admin/sponsors-public', data, {
      headers: { 'Content-Type': undefined as any },
    });
    return response as any;
  },

  // Delete a sponsor
  deleteSponsor: async (id: number): Promise<{ success: boolean; message: string }> => {
    const response = await apiClient.delete(`/admin/sponsors-public/${id}`);
    return response as any;
  },
};