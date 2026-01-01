import axios from 'axios';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL || '/api',
  timeout: 10000,
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    // Add auth token if available
    const token = typeof window !== 'undefined' ? localStorage.getItem('authToken') : null;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Handle unauthorized access
      if (typeof window !== 'undefined') {
        localStorage.removeItem('authToken');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// API endpoints
export const apiEndpoints = {
  // Auth
  login: (credentials: { email: string; password: string }) =>
    api.post('/auth/login', credentials),
  logout: () => api.post('/auth/logout'),
  register: (userData: { name: string; email: string; password: string }) =>
    api.post('/auth/register', userData),

  // Jars
  getJars: () => api.get('/jars'),
  createJar: (jarData: any) => api.post('/jars', jarData),
  updateJar: (jarId: string, data: any) => api.put(`/jars/${jarId}`, data),
  deleteJar: (jarId: string) => api.delete(`/jars/${jarId}`),

  // Notes
  getNotes: (jarId: string) => api.get(`/jars/${jarId}/notes`),
  createNote: (jarId: string, noteData: any) => api.post(`/jars/${jarId}/notes`, noteData),
  updateNote: (jarId: string, noteId: string, data: any) =>
    api.put(`/jars/${jarId}/notes/${noteId}`, data),
  deleteNote: (jarId: string, noteId: string) =>
    api.delete(`/jars/${jarId}/notes/${noteId}`),

  // Analytics
  getAnalytics: () => api.get('/analytics'),

  // Subscription
  getSubscription: () => api.get('/subscription'),
  createSubscription: (planData: any) => api.post('/subscription', planData),
  updateSubscription: (data: any) => api.put('/subscription', data),
};

export default api;
