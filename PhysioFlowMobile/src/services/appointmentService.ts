import { api } from './api';

export const appointmentService = {
  list: (params?: any) => api.get('/appointments/', { params }).then(r => r.data),
  upcoming: () => api.get('/appointments/upcoming/').then(r => r.data),
  get: (id: string) => api.get(`/appointments/${id}/`).then(r => r.data),
  create: (data: any) => api.post('/appointments/', data).then(r => r.data),
  update: (id: string, data: any) => api.patch(`/appointments/${id}/`, data).then(r => r.data),
  delete: (id: string) => api.delete(`/appointments/${id}/`),

  getBalance: (patientId: number) =>
    api.get(`/patients/${patientId}/balance/`).then(r => r.data),

  addTransaction: (patientId: number, data: any) =>
    api.post(`/patients/${patientId}/balance/transactions/`, data).then(r => r.data),
};
