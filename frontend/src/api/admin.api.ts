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
};