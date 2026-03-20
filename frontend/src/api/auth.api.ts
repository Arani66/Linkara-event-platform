// src/api/auth.api.ts
import apiClient from './client';

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface SignupData {
  email: string;
  password: string;
  full_name: string;
  role: 'volunteer' | 'sponsor' | 'community_admin';
  community_name?: string;
}

export interface User {
  id: number;
  email: string;
  full_name?: string;
  company_name?: string | null;
  tier?: string | null;
  club_name?: string | null;
  profile_image_url?: string | null;
  role: 'volunteer' | 'sponsor' | 'community_admin' | 'platform_admin';
  is_approved: boolean;
  community_id?: number;
  community_ids?: number[]; // Added for users who belong to multiple communities
  isAdmin?: boolean;
}

export const USER_UPDATED_EVENT = 'app:user-updated';

const readStoredUser = (): User | null => {
  const userStr = localStorage.getItem('user');
  if (!userStr) return null;

  try {
    return JSON.parse(userStr);
  } catch {
    return null;
  }
};

const writeStoredUser = (nextUser: User): User => {
  localStorage.setItem('user', JSON.stringify(nextUser));
  window.dispatchEvent(new CustomEvent(USER_UPDATED_EVENT, { detail: nextUser }));
  return nextUser;
};

export const syncStoredUser = (partial: Partial<User>): User | null => {
  const existing = readStoredUser();
  if (!existing) return null;
  const merged = { ...existing, ...partial } as User;
  return writeStoredUser(merged);
};

export interface AuthResponse {
  success: boolean;
  data: {
    user: User;
    token: string;
  };
  message?: string;
}

export interface UpdateProfileData {
  full_name?: string;
  email?: string;
}

export interface ChangePasswordData {
  old_password: string;
  new_password: string;
}

export const authAPI = {
  // Login
  login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
    // ✅ Interceptor returns response.data, so this IS AuthResponse
    const response: AuthResponse = await apiClient.post('/auth/login', credentials);
    
    // Store token and user in localStorage
    if (response.data?.token) {
      localStorage.setItem('token', response.data.token);
      writeStoredUser(response.data.user);
    }
    
    return response;
  },

  // Signup
  signup: async (data: SignupData): Promise<AuthResponse> => {
    const response: AuthResponse = await apiClient.post('/auth/signup', data);
    
    // Store token and user in localStorage
    if (response.data?.token) {
      localStorage.setItem('token', response.data.token);
      writeStoredUser(response.data.user);
    }
    
    return response;
  },

  // Get current user
  getCurrentUser: async (): Promise<User> => {
    const response: { success: boolean; data: User } = await apiClient.get('/auth/me');
    
    // Update user in localStorage
    if (response.data) {
      syncStoredUser(response.data);
    }
    
    return response.data;
  },

  // Update profile
  updateProfile: async (data: UpdateProfileData): Promise<User> => {
    const response: { success: boolean; data: User } = await apiClient.put('/auth/profile', data);
    
    // Update user in localStorage
    if (response.data) {
      syncStoredUser(response.data);
    }
    
    return response.data;
  },

  // Update profile image
  uploadProfileImage: async (file: File): Promise<User> => {
    const formData = new FormData();
    formData.append('image', file);

    const response: { success: boolean; data: User } = await apiClient.post('/auth/profile-image', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });

    if (response.data) {
      syncStoredUser(response.data);
    }

    return response.data;
  },

  // Change password
  changePassword: async (data: ChangePasswordData): Promise<void> => {
    await apiClient.post('/auth/change-password', data);
  },

  // Logout
  logout: async (): Promise<void> => {
    try {
      await apiClient.post('/auth/logout');
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
  },

  // Check if user is authenticated
  isAuthenticated: (): boolean => {
    const token = localStorage.getItem('token');
    return !!token;
  },

  // Get stored user from localStorage
  getStoredUser: (): User | null => {
    return readStoredUser();
  },
};