import { api } from '../services/api';

const unwrap = (p) => p.then((r) => r.data);

function notifySiteUpdated() {
  try {
    new BroadcastChannel('site-updated').postMessage({ at: Date.now() });
  } catch { /* ignore */ }
}

/**
 * Compresses large mobile camera photos (> 1.2 MB) to max 1600px JPEG/WebP
 * so uploads from any admin device succeed fast without hitting size limits.
 */
async function compressImageIfNeeded(file) {
  if (!file || file.type === 'image/svg+xml' || file.size <= 1.2 * 1024 * 1024) {
    return file;
  }
  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      const maxDim = 1600;
      let { width, height } = img;
      if (width > maxDim || height > maxDim) {
        if (width >= height) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          if (!blob || blob.size >= file.size) return resolve(file);
          const name = (file.name || 'photo').replace(/\.[^.]+$/, '') + '.webp';
          resolve(new File([blob], name, { type: 'image/webp' }));
        },
        'image/webp',
        0.85
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(file);
    };
    img.src = url;
  });
}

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
  create: (path, data) => unwrap(api.post(`/admin/${path}`, data)).then((r) => { notifySiteUpdated(); return r; }),
  update: (path, id, data) => unwrap(api.put(`/admin/${path}/${id}`, data)).then((r) => { notifySiteUpdated(); return r; }),
  remove: (path, id) => unwrap(api.delete(`/admin/${path}/${id}`)).then((r) => { notifySiteUpdated(); return r; }),
  settings: () => unwrap(api.get('/admin/settings')),
  saveSettings: (data) => unwrap(api.put('/admin/settings', data)).then((r) => { notifySiteUpdated(); return r; }),
  upload: async (file, folder = 'site') => {
    const ready = await compressImageIfNeeded(file);
    const fd = new FormData();
    fd.append('folder', folder);
    fd.append('image', ready);
    return unwrap(api.post('/admin/uploads', fd, { headers: { 'Content-Type': 'multipart/form-data' }, timeout: 60000 }));
  },
  uploadMultiple: async (files, folder = 'site') => {
    const fd = new FormData();
    fd.append('folder', folder);
    for (const f of files) {
      // eslint-disable-next-line no-await-in-loop
      fd.append('images', await compressImageIfNeeded(f));
    }
    return unwrap(api.post('/admin/uploads/multiple', fd, { headers: { 'Content-Type': 'multipart/form-data' }, timeout: 120000 }));
  },
  mediaList: (params) => unwrap(api.get('/admin/media', { params })),
  mediaUpdate: (id, data) => unwrap(api.patch(`/admin/media/${id}`, data)),
  mediaReplace: async (id, file) => {
    const ready = await compressImageIfNeeded(file);
    const fd = new FormData();
    fd.append('image', ready);
    return unwrap(api.put(`/admin/media/${id}`, fd, { headers: { 'Content-Type': 'multipart/form-data' }, timeout: 60000 }));
  },
  mediaDelete: (id) => unwrap(api.delete(`/admin/media/${id}`)),
  users: () => unwrap(api.get('/admin/users')),
  createUser: (data) => unwrap(api.post('/admin/users', data)),
  updateUser: (id, data) => unwrap(api.patch(`/admin/users/${id}`, data)),
  deleteUser: (id) => unwrap(api.delete(`/admin/users/${id}`)),
};
