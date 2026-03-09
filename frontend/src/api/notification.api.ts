// src/api/notification.api.ts
import apiClient from './client';
import type { AppNotification } from '../types/notification';

export const notificationAPI = {
  // Get all notifications (apiClient interceptor already returns response.data)
  getAll: async (filters?: {
    is_read?: boolean;
    type?: string;
  }): Promise<AppNotification[]> => {
    const response = await apiClient.get('/notifications', { params: filters });
    // response = { success: true, data: [...] }
    return (response as any)?.data ?? [];
  },

  // Get notification by ID
  getById: async (id: number): Promise<AppNotification> => {
    const response = await apiClient.get(`/notifications/${id}`);
    return (response as any)?.data;
  },

  // Mark notification as read
  markAsRead: async (id: number): Promise<AppNotification> => {
    const response = await apiClient.put(`/notifications/${id}/read`);
    return (response as any)?.data;
  },

  // Mark all notifications as read
  markAllAsRead: async (): Promise<{ count: number }> => {
    const response = await apiClient.put('/notifications/read-all');
    return (response as any)?.data ?? { count: 0 };
  },

  // Delete notification
  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/notifications/${id}`);
  },

  // Get unread count
  getUnreadCount: async (): Promise<number> => {
    const response = await apiClient.get('/notifications/unread-count');
    // response = { success: true, data: { count: X } }
    return (response as any)?.data?.count ?? 0;
  },
};