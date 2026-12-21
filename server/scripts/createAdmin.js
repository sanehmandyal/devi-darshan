// Usage: ADMIN_EMAIL=... ADMIN_PASSWORD=... ADMIN_NAME=... npm run create-admin
// The only way to create an admin account. There is no public registration endpoint.
import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { Admin } from '../models/Admin.js';

const email = (process.env.ADMIN_EMAIL || '').toLowerCase().trim();
const password = process.env.ADMIN_PASSWORD || '';
const name = process.env.ADMIN_NAME || 'Owner';

if (!email || password.length < 10 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
  console.error('Set ADMIN_EMAIL and ADMIN_PASSWORD (min 10 chars, letters and numbers).');
  process.exit(1);
}
await mongoose.connect(env.mongoUri);
const existing = await Admin.findOne({ email });
if (existing) {
  console.error('An admin with this email already exists.');
} else {
  await Admin.create({ name, email, password, role: 'superadmin' });
  console.info(`Admin created: ${email}`);
}
await mongoose.disconnect();
