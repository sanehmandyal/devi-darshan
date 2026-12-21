import bcrypt from 'bcryptjs';
import { Admin } from '../models/Admin.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { COOKIE_NAME, cookieOptions, signToken } from '../middleware/auth.js';

const MAX_ATTEMPTS = 5;
const LOCK_MS = 15 * 60 * 1000;
// Used to keep response time similar when the email does not exist
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', 12);

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const admin = await Admin.findOne({ email }).select('+password +failedLoginAttempts +lockUntil');

  if (!admin || !admin.isActive) {
    await bcrypt.compare(password, DUMMY_HASH);
    throw new AppError('Invalid email or password', 401);
  }
  if (admin.lockUntil && admin.lockUntil > new Date()) {
    throw new AppError('Account temporarily locked after repeated failed attempts. Try again later.', 423);
  }

  const ok = await admin.comparePassword(password);
  if (!ok) {
    admin.failedLoginAttempts = (admin.failedLoginAttempts || 0) + 1;
    if (admin.failedLoginAttempts >= MAX_ATTEMPTS) {
      admin.lockUntil = new Date(Date.now() + LOCK_MS);
      admin.failedLoginAttempts = 0;
    }
    await Admin.updateOne({ _id: admin._id }, { failedLoginAttempts: admin.failedLoginAttempts, lockUntil: admin.lockUntil });
    throw new AppError('Invalid email or password', 401);
  }

  await Admin.updateOne({ _id: admin._id }, { failedLoginAttempts: 0, lockUntil: null, lastLoginAt: new Date() });
  res.cookie(COOKIE_NAME, signToken(admin._id), cookieOptions());
  res.json({ success: true, admin: { id: admin._id, name: admin.name, email: admin.email, role: admin.role } });
});

export const logout = asyncHandler(async (_req, res) => {
  const { maxAge, ...opts } = cookieOptions();
  res.clearCookie(COOKIE_NAME, opts);
  res.json({ success: true, message: 'Signed out' });
});

export const me = asyncHandler(async (req, res) => {
  const a = req.admin;
  res.json({ success: true, admin: { id: a._id, name: a.name, email: a.email, role: a.role } });
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const admin = await Admin.findById(req.admin._id).select('+password');
  if (!(await admin.comparePassword(currentPassword))) throw new AppError('Current password is incorrect', 400);
  if (currentPassword === newPassword) throw new AppError('New password must be different', 400);
  admin.password = newPassword;
  await admin.save();
  res.cookie(COOKIE_NAME, signToken(admin._id), cookieOptions());
  res.json({ success: true, message: 'Password updated' });
});
