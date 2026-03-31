import { api } from './api';

export const exerciseService = {
  bodyRegions: () => api.get('/exercises/body-regions/').then(r => r.data),

  categories: (bodyRegionId?: number) =>
    api.get('/exercises/categories/', { params: bodyRegionId ? { body_region: bodyRegionId } : {} }).then(r => r.data),

  list: (params?: { category?: number; search?: string; difficulty?: string }) =>
    api.get('/exercises/', { params }).then(r => r.data),

  get: (id: string) => api.get(`/exercises/${id}/`).then(r => r.data),

  create: (data: any) => api.post('/exercises/', data).then(r => r.data),
};
