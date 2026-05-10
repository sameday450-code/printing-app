import api from './api';

export const authService = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  getProfile: () => api.get('/auth/profile'),
  changePassword: (data) => api.put('/auth/change-password', data),
};

export const categoryService = {
  getAll: (params) => api.get('/categories', { params }),
  getActive: () => api.get('/categories/active'),
  getById: (id) => api.get(`/categories/${id}`),
  create: (data) => api.post('/categories', data),
  update: (id, data) => api.put(`/categories/${id}`, data),
  delete: (id) => api.delete(`/categories/${id}`),
};

export const serviceService = {
  getAll: (params) => api.get('/services', { params }),
  getById: (id) => api.get(`/services/${id}`),
  create: (data) => api.post('/services', data),
  update: (id, data) => api.put(`/services/${id}`, data),
  delete: (id) => api.delete(`/services/${id}`),
  addQuality: (serviceId, data) => api.post(`/services/${serviceId}/qualities`, data),
  updateQuality: (serviceId, qualityId, data) => api.put(`/services/${serviceId}/qualities/${qualityId}`, data),
  deleteQuality: (serviceId, qualityId) => api.delete(`/services/${serviceId}/qualities/${qualityId}`),
  addSize: (serviceId, data) => api.post(`/services/${serviceId}/sizes`, data),
  updateSize: (serviceId, sizeId, data) => api.put(`/services/${serviceId}/sizes/${sizeId}`, data),
  deleteSize: (serviceId, sizeId) => api.delete(`/services/${serviceId}/sizes/${sizeId}`),
};

export const employeeService = {
  getAll: (params) => api.get('/employees', { params }),
  getById: (id) => api.get(`/employees/${id}`),
  create: (data) => api.post('/employees', data),
  update: (id, data) => api.put(`/employees/${id}`, data),
  delete: (id) => api.delete(`/employees/${id}`),
};

export const bookingService = {
  getAll: (params) => api.get('/bookings', { params }),
  getById: (id) => api.get(`/bookings/${id}`),
  create: (data) => api.post('/bookings', data),
  updateStatus: (id, status) => api.patch(`/bookings/${id}/status`, { status }),
  getUpcoming: (params) => api.get('/bookings/upcoming', { params }),
};

export const entryService = {
  getAll: (params) => api.get('/entries', { params }),
  getMyEntries: (params) => api.get('/entries/my', { params }),
  getById: (id) => api.get(`/entries/${id}`),
  create: (data) => api.post('/entries', data),
};

export const qrcodeService = {
  getAll: () => api.get('/qrcodes'),
  getById: (id) => api.get(`/qrcodes/${id}`),
  generate: (data) => api.post('/qrcodes', data),
  delete: (id) => api.delete(`/qrcodes/${id}`),
  trackScan: (id) => api.post(`/qrcodes/${id}/scan`),
};

export const dashboardService = {
  getSummary: () => api.get('/dashboard/summary'),
};
