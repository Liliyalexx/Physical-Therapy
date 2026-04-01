import { api } from './api';

export const programService = {
  list: (patientId: number) =>
    api.get(`/patients/${patientId}/programs/`).then(r => r.data),

  get: (patientId: number, programId: string) =>
    api.get(`/patients/${patientId}/programs/${programId}/`).then(r => r.data),

  create: (patientId: number, data: any) =>
    api.post(`/patients/${patientId}/programs/`, data).then(r => r.data),

  update: (patientId: number, programId: string, data: any) =>
    api.patch(`/patients/${patientId}/programs/${programId}/`, data).then(r => r.data),

  delete: (patientId: number, programId: string) =>
    api.delete(`/patients/${patientId}/programs/${programId}/`),

  completeItem: (patientId: number, programId: string, itemId: number, completed: boolean) =>
    api.patch(`/patients/${patientId}/programs/${programId}/items/${itemId}/`, { completed }).then(r => r.data),
};
