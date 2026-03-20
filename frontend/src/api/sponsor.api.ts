// src/api/sponsor.api.ts
import apiClient from './client';
import { syncStoredUser } from './auth.api';

export interface Sponsor {
  id: number;
  user_id: number;
  company_name: string | null;
  industry?: string | null;
  logo_url?: string | null;
  email?: string;
  full_name?: string;
  preferred_categories?: string[];
  min_budget?: number;
  max_budget?: number;
  past_categories?: string[];
  tier: string;
  total_sponsored_amount?: number;
  events?: number;
  people_reached?: string;
  created_at: string;
  updated_at: string;
}

export interface SponsorProfileResponse {
  id: number;
  userId: number;
  fullName: string;
  companyName: string;
  industry: string;
  description: string;
  logoUrl: string;
  website: string;
  contactEmail: string;
  phoneNumber: string;
  tier: string;
  interests: string[];
  preferredCategories: string[];
  minBudget: number | null;
  maxBudget: number | null;
  totalSponsoredAmount: number;
  events: number;
  peopleReached: string;
  createdAt: string;
  updatedAt: string;
}

export interface SponsorProfileUpdatePayload {
  companyName?: string | null;
  industry?: string | null;
  description?: string | null;
  website?: string | null;
  contactEmail?: string | null;
  phoneNumber?: string | null;
  tier?: string | null;
  minBudget?: number | null;
  maxBudget?: number | null;
}

const getSponsorProfile = async (): Promise<SponsorProfileResponse> => {
  const response: { success: boolean; data: SponsorProfileResponse } = await apiClient.get('/sponsors/profile');
  return response.data;
};

const updateSponsorProfile = async (data: SponsorProfileUpdatePayload): Promise<SponsorProfileResponse> => {
  const response: { success: boolean; data: SponsorProfileResponse } = await apiClient.put('/sponsors/profile', data);
  return response.data;
};

const updateSponsorCategories = async (preferredCategories: string[]): Promise<SponsorProfileResponse> => {
  const response: { success: boolean; data: SponsorProfileResponse } = await apiClient.put('/sponsors/categories', {
    preferredCategories,
  });
  return response.data;
};

const updateSponsorInterests = async (interests: string[]): Promise<SponsorProfileResponse> => {
  const response: { success: boolean; data: SponsorProfileResponse } = await apiClient.put('/sponsors/interests', { interests });
  return response.data;
};

const updateSponsorLogo = async (file: File): Promise<SponsorProfileResponse> => {
  const formData = new FormData();
  formData.append('logo', file);

  const response: { success: boolean; data: SponsorProfileResponse } = await apiClient.post('/sponsors/logo', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

  if (response.data?.logoUrl) {
    syncStoredUser({ profile_image_url: response.data.logoUrl });
  }

  return response.data;
};

export const sponsorAPI = {
  // Get all sponsors (for community admin to select)
  getAll: async (): Promise<Sponsor[]> => {
    const response: { success: boolean; data: Sponsor[] } = await apiClient.get('/sponsors');
    return response.data;
  },

  // Get sponsor by ID
  getById: async (id: number): Promise<Sponsor> => {
    const response: { success: boolean; data: Sponsor } = await apiClient.get(`/sponsors/${id}`);
    return response.data;
  },

  // New profile helpers used by Sponsor Profile page
  getSponsorProfile,
  updateSponsorProfile,
  updateSponsorCategories,
  updateSponsorInterests,
  updateSponsorLogo,

  // Backward-compatible aliases
  getProfile: getSponsorProfile,
  updateProfile: updateSponsorProfile,
  createProfile: updateSponsorProfile,
};