// src/api/proposal.api.ts
import apiClient from './client';

export interface Proposal {
  id: number;
  community_id: number;
  community_name?: string;
  event_name: string;
  category: string;
  budget: number;
  deadline?: string;
  sponsor_id?: number;
  sponsor_name?: string;
  status: 'draft' | 'sent';
  sponsor_decision: 'pending' | 'accepted' | 'rejected';
  pdf_file_url?: string;
  last_edited: string;
  created_at: string;
}

export const proposalAPI = {
  // ===== COMMUNITY ADMIN APIs =====

  create: async (formData: FormData): Promise<Proposal> => {
    const response: any = await apiClient.post('/proposals', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  getAll: async (filters?: {
    status?: 'ALL' | 'draft' | 'sent';
    sponsor_decision?: 'ALL' | 'pending' | 'accepted' | 'rejected';
    search?: string;
  }): Promise<Proposal[]> => {
    const response: any = await apiClient.get('/proposals', { params: filters });
    return response.data;
  },

  getById: async (id: number): Promise<Proposal> => {
    const response: any = await apiClient.get(`/proposals/${id}`);
    return response.data;
  },

  update: async (id: number, formData: FormData): Promise<Proposal> => {
    const response: any = await apiClient.put(`/proposals/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/proposals/${id}`);
  },

  // ===== SPONSOR APIs =====

  getReceived: async (filters?: {
    decision?: 'ALL' | 'pending' | 'accepted' | 'rejected';
    search?: string;
  }): Promise<Proposal[]> => {
    const response: any = await apiClient.get('/proposals/received', { params: filters });
    return response.data;
  },

  accept: async (id: number): Promise<Proposal> => {
    const response: any = await apiClient.put(`/proposals/${id}/accept`);
    return response.data;
  },

  reject: async (id: number): Promise<Proposal> => {
    const response: any = await apiClient.put(`/proposals/${id}/reject`);
    return response.data;
  },

  bulkAccept: async (ids: number[]): Promise<{ success: boolean; count: number }> => {
    const response: any = await apiClient.put('/proposals/bulk-accept', { ids });
    return response;
  },

  bulkReject: async (ids: number[]): Promise<{ success: boolean; count: number }> => {
    const response: any = await apiClient.put('/proposals/bulk-reject', { ids });
    return response;
  },

  // ===== SHARED APIs =====

  viewPDF: (id: number): string => {
    return `${apiClient.defaults.baseURL}/proposals/${id}/pdf`;
  },

  getStats: async (): Promise<{
    total: number;
    pending: number;
    accepted: number;
    rejected: number;
  }> => {
    const response: any = await apiClient.get('/proposals/stats');
    return response.data;
  },
};