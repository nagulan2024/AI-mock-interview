import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

// Add request interceptor to include JWT token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => Promise.reject(error));

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  me: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
  changePassword: (data) => api.put('/auth/change-password', data),
  uploadResume: (data) => api.post('/auth/resume', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
};

export const interviewAPI = {
  create: (data) => api.post('/interviews', data),
  list: (params) => api.get('/interviews', { params }),
  get: (id) => api.get(`/interviews/${id}`),
  update: (id, data) => api.put(`/interviews/${id}`, data),
  delete: (id) => api.delete(`/interviews/${id}`),
};

export const aiAPI = {
  generateQuestions: (data) => api.post('/ai/generate-questions', data),
  evaluateAnswer: (data) => api.post('/ai/evaluate-answer', data),
  roleReversalAnswer: (data) => api.post('/ai/role-reversal-answer', data),
  generateFollowup: (data) => api.post('/ai/generate-followup', data),
  careerGuidance: (data) => api.post('/ai/career-guidance', data),
};

export const analyticsAPI = {
  dashboard: () => api.get('/analytics/dashboard'),
};

export default api;
