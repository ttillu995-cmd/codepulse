import axios from 'axios';

const STORAGE_KEY = 'cp_user';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api'
});

api.interceptors.request.use((config) => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed?.token) {
        config.headers.Authorization = `Bearer ${parsed.token}`;
      }
    }
  } catch {
    localStorage.removeItem(STORAGE_KEY);
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const url = error.config?.url || '';
      if (!url.includes('/auth/login') && !url.includes('/auth/register')) {
        localStorage.removeItem(STORAGE_KEY);
        window.dispatchEvent(new CustomEvent('cp:unauthorized'));
      }
    }
    return Promise.reject(error);
  }
);

export function getSavedUser() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    localStorage.removeItem(STORAGE_KEY);
    return null;
  }
}

export function saveUserSession(user) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
}

export function clearUserSession() {
  localStorage.removeItem(STORAGE_KEY);
}

export default api;
