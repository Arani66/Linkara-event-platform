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

export interface AIMatchResult {
  id: number;
  name: string;
  score: number;
  company_name?: string;
}

export const proposalAPI = {
  // ===== COMMUNITY ADMIN APIs =====

  // ✅ FIXED - Create proposal accepts FormData directly
  create: async (formData: FormData): Promise<Proposal> => {
    const response: any = await apiClient.post('/proposals', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  // Get all proposals (community admin)
  getAll: async (filters?: {
    status?: 'ALL' | 'draft' | 'sent';
    sponsor_decision?: 'ALL' | 'pending' | 'accepted' | 'rejected';
    search?: string;
  }): Promise<Proposal[]> => {
    const response: any = await apiClient.get('/proposals', { params: filters });
    return response.data;
  },

  // Get proposal by ID
  getById: async (id: number): Promise<Proposal> => {
    const response: any = await apiClient.get(`/proposals/${id}`);
    return response.data;
  },

  // ✅ FIXED - Update proposal accepts FormData directly
  update: async (id: number, formData: FormData): Promise<Proposal> => {
    const response: any = await apiClient.put(`/proposals/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  // Delete proposal
  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/proposals/${id}`);
  },

  // AI sponsor matching
  aiMatch: async (data: {
    event_name: string;
    category: string;
    budget: number;
  }): Promise<AIMatchResult[]> => {
    const response: any = await apiClient.post('/proposals/ai-match', data);
    return response.data;
  },

  // ===== SPONSOR APIs =====

  // Get received proposals (sponsor view)
  getReceived: async (filters?: {
    decision?: 'ALL' | 'pending' | 'accepted' | 'rejected';
    search?: string;
  }): Promise<Proposal[]> => {
    const response: any = await apiClient.get('/proposals/received', { params: filters });
    return response.data;
  },

  // Accept proposal (sponsor)
  accept: async (id: number): Promise<Proposal> => {
    const response: any = await apiClient.put(`/proposals/${id}/accept`);
    return response.data;
  },

  // Reject proposal (sponsor)
  reject: async (id: number): Promise<Proposal> => {
    const response: any = await apiClient.put(`/proposals/${id}/reject`);
    return response.data;
  },

  // Bulk accept proposals (sponsor)
  bulkAccept: async (ids: number[]): Promise<{ success: boolean; count: number }> => {
    const response: any = await apiClient.put('/proposals/bulk-accept', { ids });
    return response;
  },

  // Bulk reject proposals (sponsor)
  bulkReject: async (ids: number[]): Promise<{ success: boolean; count: number }> => {
    const response: any = await apiClient.put('/proposals/bulk-reject', { ids });
    return response;
  },

  // ===== SHARED APIs =====

  // View/Download PDF
  viewPDF: (id: number): string => {
    return `${apiClient.defaults.baseURL}/proposals/${id}/pdf`;
  },

  // Get proposal stats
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