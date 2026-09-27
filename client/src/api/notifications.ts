import { apiRequest } from './client';
import { AppNotification } from '../types';

export const notificationsApi = {
  list: (): Promise<AppNotification[]> =>
    apiRequest('/notifications'),

  getUnreadCount: (): Promise<{ unreadCount: number }> =>
    apiRequest('/notifications/unread-count'),

  markRead: (id: string): Promise<{ success: boolean }> =>
    apiRequest(`/notifications/${id}/read`, {
      method: 'PUT'
    }),

  markAllRead: (): Promise<{ success: boolean; updatedCount: number }> =>
    apiRequest('/notifications/read-all', {
      method: 'PUT'
    })
};
