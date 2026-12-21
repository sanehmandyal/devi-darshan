import axios from 'axios';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  withCredentials: true,
  timeout: 20000,
  headers: { 'X-Requested-With': 'XMLHttpRequest' },
});

export function errorMessage(err, fallback = 'Something went wrong. Please try again.') {
  if (err?.code === 'ECONNABORTED') return 'The request timed out. Please check your connection and try again.';
  if (!err?.response) return 'Cannot reach the server. Please check your connection or call us directly.';
  return err.response.data?.message || fallback;
}

export const publicApi = {
  site: () => api.get('/public/site', { params: { _t: Date.now() } }).then((r) => r.data),
  page: (slug) => api.get(`/public/pages/${slug}`, { params: { _t: Date.now() } }).then((r) => r.data),
  createBooking: (data) => api.post('/bookings', data).then((r) => r.data),
  createEnquiry: (data) => api.post('/enquiries', data).then((r) => r.data),
};
