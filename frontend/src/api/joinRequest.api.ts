// src/api/joinRequest.api.ts
import apiClient from './client';

export interface JoinRequest {
  id: number;
  user_id: number;
  community_id: number;
  name: string;
  email: string;
  status: 'pending' | 'accepted' | 'rejected';
  created_at: string;
}

export const joinRequestAPI = {
  // User - Send join request
  send: async (community_id: number): Promise<JoinRequest> => {
    const response: { success: boolean; data: JoinRequest } = await apiClient.post('/join-requests', { community_id });
    return response.data; // ✅ Access .data from backend response
  },

  // Community Admin - Get all join requests for their community
  getAll: async (community_id?: number): Promise<JoinRequest[]> => {
    const url = community_id ? `/join-requests?community_id=${community_id}` : '/join-requests';
    const response: { success: boolean; data: JoinRequest[] } = await apiClient.get(url);
    return response.data; // ✅ Access .data from backend response
  },

  // Community Admin - Get join request by ID
  getById: async (id: number): Promise<JoinRequest> => {
    const response: { success: boolean; data: JoinRequest } = await apiClient.get(`/join-requests/${id}`);
    return response.data; // ✅ Access .data from backend response
  },

  // Community Admin - Accept join request
  accept: async (id: number): Promise<{ success: boolean; message: string }> => {
    const response: { success: boolean; message: string } = await apiClient.put(`/join-requests/${id}/accept`);
    return response; // ✅ No .data, this IS the response
  },

  // Community Admin - Reject join request
  reject: async (id: number): Promise<{ success: boolean; message: string }> => {
    const response: { success: boolean; message: string } = await apiClient.put(`/join-requests/${id}/reject`);
    return response; // ✅ No .data, this IS the response
  },

  // User - Cancel own join request
  cancel: async (id: number): Promise<void> => {
    await apiClient.delete(`/join-requests/${id}`);
  },

  // Check if user has pending request for a community
  checkPending: async (community_id: number): Promise<boolean> => {
    const response: { success: boolean; data: { has_pending: boolean } } = await apiClient.get(`/join-requests/check/${community_id}`);
    return response.data?.has_pending || false; // ✅ Access .data.has_pending
  },
};