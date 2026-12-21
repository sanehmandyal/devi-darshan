// Safe readers for req.query values (always plain strings; never objects/operators).
export const qStr = (v, max = 100) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
export const qInt = (v, def, min = 1, max = 100) => {
  const n = parseInt(v, 10);
  if (Number.isNaN(n)) return def;
  return Math.min(Math.max(n, min), max);
};
export const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
