import { api, tokenStorage } from './api';

export interface LoginCredentials { email: string; password: string }
export interface RegisterData {
  email: string; first_name: string; last_name: string;
  password: string; password2: string; invite_token?: string;
}
export interface TherapistRegisterData {
  email: string; first_name: string; last_name: string;
  password: string; password2: string; clinic_name: string;
  license_number?: string; specialization?: string;
}

export const authService = {
  loginTherapist: async (creds: LoginCredentials) => {
    const { data } = await api.post('/auth/login/', creds);
    await tokenStorage.setTokens(data.access, data.refresh);
    return data;
  },

  registerTherapist: async (data: TherapistRegisterData) => {
    const res = await api.post('/clinics/register/', data);
    await tokenStorage.setTokens(res.data.access, res.data.refresh);
    return res.data;
  },

  registerPatient: async (data: RegisterData) => {
    const res = await api.post('/auth/register/', data);
    await tokenStorage.setTokens(res.data.access, res.data.refresh);
    return res.data;
  },

  logout: async (refreshToken: string) => {
    try { await api.post('/auth/logout/', { refresh: refreshToken }); } catch {}
    await tokenStorage.clear();
  },

  me: () => api.get('/auth/me/').then(r => r.data),

  updateMe: (data: Partial<{ first_name: string; last_name: string; phone: string }>) =>
    api.patch('/auth/me/', data).then(r => r.data),

  registerDeviceToken: (token: string) =>
    api.post('/auth/device-token/', { token }),

  validateInvite: (token: string) =>
    api.get(`/patients/invite/${token}/accept/`).then(r => r.data),
};
