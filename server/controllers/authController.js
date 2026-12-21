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

// ---------- Superadmin User Management ----------
export const listUsers = asyncHandler(async (_req, res) => {
  const data = await Admin.find().select('-password').sort({ createdAt: -1 }).lean();
  res.json({ success: true, data });
});

export const createUser = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;
  const exists = await Admin.exists({ email });
  if (exists) throw new AppError('An admin with this email already exists', 409);
  const user = await Admin.create({
    name,
    email,
    password,
    role: role === 'superadmin' ? 'superadmin' : 'admin',
  });
  res.status(201).json({ success: true, data: { _id: user._id, name: user.name, email: user.email, role: user.role, isActive: user.isActive } });
});

export const updateUser = asyncHandler(async (req, res) => {
  if (String(req.params.id) === String(req.admin._id) && req.body.isActive === false) {
    throw new AppError('You cannot deactivate your own account', 400);
  }
  const patch = {};
  if (req.body.name !== undefined) patch.name = req.body.name;
  if (req.body.role && ['admin', 'superadmin'].includes(req.body.role)) patch.role = req.body.role;
  if (req.body.isActive !== undefined) patch.isActive = Boolean(req.body.isActive);
  const user = await Admin.findByIdAndUpdate(req.params.id, patch, { new: true, runValidators: true }).select('-password').lean();
  if (!user) throw new AppError('User not found', 404);
  res.json({ success: true, data: user });
});

export const deleteUser = asyncHandler(async (req, res) => {
  if (String(req.params.id) === String(req.admin._id)) {
    throw new AppError('You cannot delete your own account', 400);
  }
  const user = await Admin.findByIdAndDelete(req.params.id);
  if (!user) throw new AppError('User not found', 404);
  res.json({ success: true, message: 'Admin user deleted' });
});
