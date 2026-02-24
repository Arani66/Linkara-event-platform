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

  // Get all sponsors
  getSponsors: async (): Promise<AdminSponsor[]> => {
    const response = await apiClient.get('/admin/sponsors-public');
    console.log('🔍 [getSponsors] Full response:', response);
    console.log('🔍 [getSponsors] response.data:', response.data);
    console.log('🔍 [getSponsors] response.success:', response.success);
    // Response is already unwrapped by interceptor: { success: true, data: [...] }
    return response.data;
  },

  // Update sponsor metrics
  updateSponsor: async (id: number, data: {
    total_sponsored_amount?: number;
    events?: number;
    people_reached?: string;
  }): Promise<AdminSponsor> => {
    const response = await apiClient.put(`/admin/sponsors-public/${id}`, data);
    // Response is already unwrapped by interceptor: { success: true, data: {...} }
    return response.data;
  },
};