// src/api/sponsor.api.ts
import apiClient from './client';

export interface Sponsor {
  id: number;
  user_id: number;
  company_name: string;
  email?: string;
  preferred_categories?: string[];
  min_budget?: number;
  max_budget?: number;
  past_categories?: string[];
  tier: 'basic' | 'premium' | 'enterprise';
  total_sponsored_amount?: number;
  events?: number;
  people_reached?: string;
  created_at: string;
  updated_at: string;
}

export interface SponsorProfile {
  company_name?: string;
  preferred_categories?: string[];
  min_budget?: number;
  max_budget?: number;
}

export const sponsorAPI = {
  // Get all sponsors (for community admin to select)
  getAll: async (): Promise<Sponsor[]> => {
    const response = await apiClient.get('/sponsors');
    return response.data;
  },

  // Get sponsor by ID
  getById: async (id: number): Promise<Sponsor> => {
    const response = await apiClient.get(`/sponsors/${id}`);
    return response.data;
  },

  // Get sponsor profile (own profile)
  getProfile: async (): Promise<Sponsor> => {
    const response = await apiClient.get('/sponsors/profile');
    return response.data;
  },

  // Update sponsor profile
  updateProfile: async (data: SponsorProfile): Promise<Sponsor> => {
    const response = await apiClient.put('/sponsors/profile', data);
    return response.data;
  },

  // Create sponsor profile (if not exists)
  createProfile: async (data: SponsorProfile): Promise<Sponsor> => {
    const response = await apiClient.post('/sponsors/profile', data);
    return response.data;
  },
};