import axios from 'axios';
import { toast } from 'sonner';
import { useAuthStore } from '../stores/authStore';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost/api',
  // withCredentials ensures the browser sends cookies (session auth) on every request
  // This is required for Laravel Sanctum cookie-based authentication
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    // Explicitly set Accept-Language and other headers that some backends expect
    'Accept-Language': 'id-ID,id;q=0.9,en;q=0.8',
  },
});

// Request interceptor - add auth token as fallback if cookies fail
api.interceptors.request.use(
  (config) => {
    // Log request untuk debugging
    console.debug(`[API] ${config.method?.toUpperCase()} ${config.baseURL}${config.url}`);
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response?.data?.message || 'Terjadi kesalahan';
    const status = error.response?.status;

    console.error(`[API Error] Status ${status}: ${message}`);

    if (status === 401) {
      // Auto-logout when token is expired/invalid — but NOT on login attempts
      // (wrong password also returns 401 and shouldn't trigger a logout).
      const isLoginRequest = error.config?.url?.includes('/auth/login');
      if (!isLoginRequest) {
        useAuthStore.getState().clearAuth();
        window.location.replace('/login');
      }
    } else if (status === 403) {
      toast.error('Anda tidak memiliki akses ke halaman ini');
    } else if (status === 422) {
      // Validation errors - let caller handle
    } else if (status && status >= 500) {
      toast.error('Server error: ' + message);
    }

    return Promise.reject(error);
  }
);

export default api;
