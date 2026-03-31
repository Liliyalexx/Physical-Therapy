import { api } from './api';

export const chatService = {
  rooms: () => api.get('/chat/rooms/').then(r => r.data),
  getRoom: (id: string) => api.get(`/chat/rooms/${id}/`).then(r => r.data),
  createRoom: (data: any) => api.post('/chat/rooms/', data).then(r => r.data),
  messages: (roomId: string, cursor?: string) =>
    api.get(`/chat/rooms/${roomId}/messages/`, { params: cursor ? { cursor } : {} }).then(r => r.data),
};
