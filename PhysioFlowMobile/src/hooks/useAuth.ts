import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../store';
import { setCredentials, clearAuth } from '../store/authSlice';
import { authService } from '../services/authService';
import { tokenStorage } from '../services/api';

export function useAuth() {
  const dispatch = useDispatch<AppDispatch>();
  const { user, isAuthenticated } = useSelector((s: RootState) => s.auth);

  const loginTherapist = async (email: string, password: string) => {
    const data = await authService.loginTherapist({ email, password });
    dispatch(setCredentials({ user: data.user, access: data.access, refresh: data.refresh }));
    return data;
  };

  const registerTherapist = async (formData: any) => {
    const data = await authService.registerTherapist(formData);
    dispatch(setCredentials({ user: data.user, access: data.access, refresh: data.refresh }));
    return data;
  };

  const registerPatient = async (formData: any) => {
    const data = await authService.registerPatient(formData);
    dispatch(setCredentials({ user: data.user, access: data.access, refresh: data.refresh }));
    return data;
  };

  const logout = async () => {
    const refresh = await tokenStorage.getRefresh();
    if (refresh) await authService.logout(refresh);
    dispatch(clearAuth());
  };

  const restoreSession = async () => {
    const access = await tokenStorage.getAccess();
    if (!access) return null;
    try {
      const user = await authService.me();
      const refresh = await tokenStorage.getRefresh();
      dispatch(setCredentials({ user, access, refresh: refresh! }));
      return user;
    } catch {
      await tokenStorage.clear();
      return null;
    }
  };

  return { user, isAuthenticated, loginTherapist, registerTherapist, registerPatient, logout, restoreSession };
}
