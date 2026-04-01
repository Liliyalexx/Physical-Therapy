import { api } from './api';

export const assessmentService = {
  list: (patientId: number) =>
    api.get(`/patients/${patientId}/results/`).then(r => r.data),

  get: (patientId: number, resultId: string) =>
    api.get(`/patients/${patientId}/results/${resultId}/`).then(r => r.data),

  create: (patientId: number, data: any) =>
    api.post(`/patients/${patientId}/results/`, data).then(r => r.data),

  update: (patientId: number, resultId: string, data: any) =>
    api.patch(`/patients/${patientId}/results/${resultId}/`, data).then(r => r.data),
};
