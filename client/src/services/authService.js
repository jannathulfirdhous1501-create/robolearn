import api from './api';
import { useAuthStore, isValidToken } from '../store/authStore';

export const authService = {
  async login(credentials) {
    const data = await api.post('/auth/login', credentials);
    if (data?.token && data?.user) {
      useAuthStore.getState().setSession(data.token, data.user);
    }
    return data;
  },

  async register(userData) {
    const data = await api.post('/auth/register', userData);
    if (data?.token && data?.user) {
      useAuthStore.getState().setSession(data.token, data.user);
    }
    return data;
  },

  logout() {
    useAuthStore.getState().logout();
  },

  getToken() {
    const token = useAuthStore.getState().token || localStorage.getItem('robolearn_token');
    return isValidToken(token) ? token : null;
  },

  getCurrentUser() {
    const { token, user } = useAuthStore.getState();
    if (user && isValidToken(token)) return user;
    const storedToken = localStorage.getItem('robolearn_token');
    if (!isValidToken(storedToken)) return null;
    try {
      const userStr = localStorage.getItem('robolearn_user');
      return userStr ? JSON.parse(userStr) : null;
    } catch {
      return null;
    }
  },

  isAuthenticated() {
    const token = this.getToken();
    return !!token && !!this.getCurrentUser();
  },
};

export default authService;
