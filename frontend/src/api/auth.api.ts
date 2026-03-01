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
  role: 'volunteer' | 'sponsor' | 'community_admin' | 'platform_admin';
  is_approved: boolean;
  community_id?: number;
  community_ids?: number[]; // Added for users who belong to multiple communities
  isAdmin?: boolean;
}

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
      localStorage.setItem('user', JSON.stringify(response.data.user));
    }
    
    return response;
  },

  // Signup
  signup: async (data: SignupData): Promise<AuthResponse> => {
    const response: AuthResponse = await apiClient.post('/auth/signup', data);
    
    // Store token and user in localStorage
    if (response.data?.token) {
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
    }
    
    return response;
  },

  // Get current user
  getCurrentUser: async (): Promise<User> => {
    const response: { success: boolean; data: User } = await apiClient.get('/auth/me');
    
    // Update user in localStorage
    if (response.data) {
      localStorage.setItem('user', JSON.stringify(response.data));
    }
    
    return response.data;
  },

  // Update profile
  updateProfile: async (data: UpdateProfileData): Promise<User> => {
    const response: { success: boolean; data: User } = await apiClient.put('/auth/profile', data);
    
    // Update user in localStorage
    if (response.data) {
      localStorage.setItem('user', JSON.stringify(response.data));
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
    const userStr = localStorage.getItem('user');
    if (!userStr) return null;
    
    try {
      return JSON.parse(userStr);
    } catch {
      return null;
    }
  },
};