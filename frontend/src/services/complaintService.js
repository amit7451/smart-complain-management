import api from './api';

// ─── Complaint Service ───────────────────────────────────────────────────────
export const complaintService = {
  getAll: (params = {}) => api.get('/complaints', { params }),
  getById: (id) => api.get(`/complaints/${id}`),
  create: (data) => api.post('/complaints', data),
  update: (id, data) => api.put(`/complaints/${id}`, data),
  delete: (id) => api.delete(`/complaints/${id}`),
  search: (params = {}) => api.get('/complaints/search', { params }),
  getAnalytics: () => api.get('/complaints/analytics'),
};

// ─── AI Service ─────────────────────────────────────────────────────────────
export const aiService = {
  analyze: (data) => api.post('/ai/analyze', data),
  batchAnalyze: () => api.post('/ai/batch-analyze'),
};
