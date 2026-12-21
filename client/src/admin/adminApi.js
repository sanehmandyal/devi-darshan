import { api } from '../services/api';

const unwrap = (p) => p.then((r) => r.data);
export const adminApi = {
  login: (email, password) => unwrap(api.post('/admin/auth/login', { email, password })),
  logout: () => unwrap(api.post('/admin/auth/logout')),
  me: () => unwrap(api.get('/admin/auth/me')),
  changePassword: (data) => unwrap(api.put('/admin/auth/password', data)),
  dashboard: () => unwrap(api.get('/admin/dashboard')),
  bookings: (params) => unwrap(api.get('/admin/bookings', { params })),
  updateBooking: (id, data) => unwrap(api.put(`/admin/bookings/${id}`, data)),
  setBookingStatus: (id, status) => unwrap(api.patch(`/admin/bookings/${id}/status`, { status })),
  deleteBooking: (id) => unwrap(api.delete(`/admin/bookings/${id}`)),
  exportBookings: (params) => api.get('/admin/bookings/export', { params, responseType: 'blob' }),
  enquiries: (params) => unwrap(api.get('/admin/enquiries', { params })),
  setEnquiryStatus: (id, status) => unwrap(api.patch(`/admin/enquiries/${id}`, { status })),
  deleteEnquiry: (id) => unwrap(api.delete(`/admin/enquiries/${id}`)),
  list: (path) => unwrap(api.get(`/admin/${path}`)),
  create: (path, data) => unwrap(api.post(`/admin/${path}`, data)),
  update: (path, id, data) => unwrap(api.put(`/admin/${path}/${id}`, data)),
  remove: (path, id) => unwrap(api.delete(`/admin/${path}/${id}`)),
  settings: () => unwrap(api.get('/admin/settings')),
  saveSettings: (data) => unwrap(api.put('/admin/settings', data)),
  upload: (file, folder) => {
    const fd = new FormData();
    fd.append('folder', folder);
    fd.append('image', file);
    return unwrap(api.post('/admin/uploads', fd, { headers: { 'Content-Type': 'multipart/form-data' }, timeout: 60000 }));
  },
};
