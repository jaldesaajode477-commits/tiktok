import axios from 'axios';

const API_BASE = '/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (data: { email: string; username: string; password: string }) =>
    api.post('/auth/register', data),
  login: (data: { email: string; password: string }) =>
    api.post('/auth/login', data),
  me: () => api.get('/auth/me'),
  logout: () => api.post('/auth/logout'),
};

// Campaigns API
export const campaignsAPI = {
  getAll: (params?: { status?: string; platform?: string }) =>
    api.get('/campaigns', { params }),
  getById: (id: number) => api.get(`/campaigns/${id}`),
  create: (data: any) => api.post('/campaigns', data),
  update: (id: number, data: any) => api.put(`/campaigns/${id}`, data),
  delete: (id: number) => api.delete(`/campaigns/${id}`),
  start: (id: number) => api.post(`/campaigns/${id}/start`),
  pause: (id: number) => api.post(`/campaigns/${id}/pause`),
};

// Contacts API
export const contactsAPI = {
  getAll: (params?: { status?: string; platform?: string; search?: string; tags?: string; limit?: number; offset?: number }) =>
    api.get('/contacts', { params }),
  getById: (id: number) => api.get(`/contacts/${id}`),
  create: (data: any) => api.post('/contacts', data),
  import: (contacts: any[]) => api.post('/contacts/import', contacts),
  update: (id: number, data: any) => api.put(`/contacts/${id}`, data),
  delete: (id: number) => api.delete(`/contacts/${id}`),
  count: () => api.get('/contacts/count'),
  exportCSV: () => api.get('/contacts/export/csv', { responseType: 'blob' }),
};

// Messages API
export const messagesAPI = {
  getAll: (params?: { campaign_id?: number; contact_id?: number; status?: string; platform?: string }) =>
    api.get('/messages', { params }),
  getById: (id: number) => api.get(`/messages/${id}`),
  send: (data: { campaign_id?: number; contact_id: number; content: string; platform: string }) =>
    api.post('/messages', data),
  sendBulk: (data: { campaign_id: number; contact_ids: number[]; message_template: string }) =>
    api.post('/messages/bulk', data),
  generate: (params: {
    template_type: string;
    tone?: string;
    name?: string;
    product?: string;
    benefit?: string;
    custom_field?: string;
    platform?: string;
  }) => api.get('/messages/generate', { params }),
};

// Templates API
export const templatesAPI = {
  getAll: (params?: { category?: string }) =>
    api.get('/templates', { params }),
  getById: (id: number) => api.get(`/templates/${id}`),
  create: (data: { name: string; content: string; category?: string }) =>
    api.post('/templates', data),
  update: (id: number, data: any) => api.put(`/templates/${id}`, data),
  delete: (id: number) => api.delete(`/templates/${id}`),
};

// Analytics API
export const analyticsAPI = {
  get: (days?: number) => api.get('/analytics', { params: { days } }),
  getDashboard: () => api.get('/analytics/dashboard'),
  getCampaign: (id: number) => api.get(`/analytics/campaign/${id}`),
};

// Accounts API
export const accountsAPI = {
  getAll: () => api.get('/accounts'),
  connect: (data: { platform: string; username: string }) =>
    api.post('/accounts/connect', data),
  disconnect: (platform: string) => api.post('/accounts/disconnect', { platform }),
  getStatus: () => api.get('/accounts/status'),
};

export default api;
