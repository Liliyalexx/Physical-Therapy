import { api } from './api';

export const patientService = {
  list: (params?: { search?: string }) =>
    api.get('/patients/', { params }).then(r => r.data),

  get: (id: number) => api.get(`/patients/${id}/`).then(r => r.data),

  create: (data: any) => api.post('/patients/', data).then(r => r.data),

  update: (id: number, data: any) => api.patch(`/patients/${id}/`, data).then(r => r.data),

  invite: (patient_id: number) => api.post('/patients/invite/', { patient_id }).then(r => r.data),

  myProfile: () => api.get('/patients/me/').then(r => r.data),
};
