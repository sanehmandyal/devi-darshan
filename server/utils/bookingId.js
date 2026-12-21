import crypto from 'crypto';

// e.g. DDT-20261219-7K3QX2 (no ambiguous characters)
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export function generateBookingId(date = new Date()) {
  const d = date.toISOString().slice(0, 10).replace(/-/g, '');
  const bytes = crypto.randomBytes(6);
  let suffix = '';
  for (const b of bytes) suffix += ALPHABET[b % ALPHABET.length];
  return `DDT-${d}-${suffix}`;
}
