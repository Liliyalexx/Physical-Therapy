import { api } from './api';

export const notificationService = {
  list: () => api.get('/notifications/').then(r => r.data),
  markRead: (id: string) => api.patch(`/notifications/${id}/`, { is_read: true }).then(r => r.data),
  markAllRead: () => api.post('/notifications/mark-all-read/').then(r => r.data),
};
