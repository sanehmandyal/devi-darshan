export const formatDate = (d) =>
  d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' }) : '-';
export const formatDateTime = (d) =>
  d ? new Date(d).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '-';
export const todayISO = () => new Date(Date.now() + 5.5 * 3600 * 1000).toISOString().slice(0, 10);
export const normalizeMobile = (v) => {
  const d = String(v || '').replace(/\D/g, '');
  if (d.length === 12 && d.startsWith('91')) return d.slice(2);
  if (d.length === 11 && d.startsWith('0')) return d.slice(1);
  return d;
};
export const MOBILE_RULE = {
  required: 'Mobile number is required',
  validate: (v) => /^[6-9]\d{9}$/.test(normalizeMobile(v)) || 'Enter a valid 10-digit Indian mobile number',
};
export const TRIP_TYPES = ['One Way', 'Round Trip', 'Local Travel', 'Temple Tour', 'Outstation'];
