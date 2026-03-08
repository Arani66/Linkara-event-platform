// src/api/notification.api.ts
import apiClient from './client';

export interface Notification {
  id: number;
  user_id: number;
  type: 'proposal' | 'meeting' | 'system' | 'join_request' | 'approval_request';
  title?: string;
  message: string;
  related_id?: number;
  is_read: boolean;
  created_at: string;
}

export const notificationAPI = {
  // Get all notifications
  getAll: async (filters?: {
    is_read?: boolean;
    type?: string;
  }): Promise<Notification[]> => {
    const response = await apiClient.get('/notifications', { params: filters });
    return response.data;
  },

  // Get notification by ID
  getById: async (id: number): Promise<Notification> => {
    const response = await apiClient.get(`/notifications/${id}`);
    return response.data;
  },

  // Mark notification as read
  markAsRead: async (id: number): Promise<Notification> => {
    const response = await apiClient.put(`/notifications/${id}/read`);
    return response.data;
  },

  // Mark all notifications as read
  markAllAsRead: async (): Promise<{ success: boolean; count: number }> => {
    const response = await apiClient.put('/notifications/read-all');
    return response.data;
  },

  // Delete notification
  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/notifications/${id}`);
  },

  // Get unread count
  getUnreadCount: async (): Promise<number> => {
    const response = await apiClient.get('/notifications/unread-count');
    return response.data?.count || 0;
  },
};