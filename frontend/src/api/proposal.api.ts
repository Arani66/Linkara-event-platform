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

export interface CreateProposalData {
  event_name: string;
  category: string;
  budget: number;
  deadline?: string;
  sponsor_id?: number;
  sponsor_name?: string;
  status?: 'draft' | 'sent';
}

export interface AIMatchResult {
  id: number;
  name: string;
  score: number;
  company_name?: string;
}

export const proposalAPI = {
  // ===== COMMUNITY ADMIN APIs =====

  // Create proposal
  create: async (data: CreateProposalData, pdfFile?: File): Promise<Proposal> => {
    const formData = new FormData();
    
    Object.entries(data).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        formData.append(key, value.toString());
      }
    });
    
    if (pdfFile) {
      formData.append('pdf', pdfFile);
    }
    
    const response: any = await apiClient.post('/proposals', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    // ✅ Extracting .data because the component expects the Proposal object directly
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

  // Update proposal
  update: async (id: number, data: Partial<CreateProposalData>, pdfFile?: File): Promise<Proposal> => {
    const formData = new FormData();
    
    Object.entries(data).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        formData.append(key, value.toString());
      }
    });
    
    if (pdfFile) {
      formData.append('pdf', pdfFile);
    }
    
    const response: any = await apiClient.put(`/proposals/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    // ✅ Extracting .data to match component usage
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

  // Send proposal (change status from draft to sent)
  send: async (id: number, sponsor_id: number): Promise<Proposal> => {
    const response: any = await apiClient.put(`/proposals/${id}/send`, { sponsor_id });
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
  // ✅ Matches Backend key 'ids' and method 'PUT'
  bulkAccept: async (ids: number[]): Promise<{ success: boolean; count: number }> => {
    return await apiClient.put('/proposals/bulk-accept', { ids });
  },

  // Bulk reject proposals (sponsor)
  // ✅ Matches Backend key 'ids' and method 'PUT'
  bulkReject: async (ids: number[]): Promise<{ success: boolean; count: number }> => {
    return await apiClient.put('/proposals/bulk-reject', { ids });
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