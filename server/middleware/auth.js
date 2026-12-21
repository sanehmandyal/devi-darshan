import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { Admin } from '../models/Admin.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const COOKIE_NAME = 'ddt_admin_token';

export function cookieOptions() {
  return {
    httpOnly: true,
    secure: env.isProd,
    sameSite: env.cookieSameSite,
    path: '/',
    maxAge: 8 * 60 * 60 * 1000,
  };
}

export function signToken(adminId) {
  return jwt.sign({ id: adminId }, env.jwtSecret, { expiresIn: env.jwtExpiresIn, algorithm: 'HS256' });
}

export const protect = asyncHandler(async (req, _res, next) => {
  let token = req.cookies?.[COOKIE_NAME];
  const header = req.headers.authorization;
  if (!token && header?.startsWith('Bearer ')) token = header.slice(7);
  if (!token) throw new AppError('Authentication required', 401);

  let payload;
  try {
    payload = jwt.verify(token, env.jwtSecret, { algorithms: ['HS256'] });
  } catch {
    throw new AppError('Session expired. Please sign in again.', 401);
  }

  const admin = await Admin.findById(payload.id);
  if (!admin || !admin.isActive) throw new AppError('Authentication required', 401);
  if (admin.passwordChangedAt && payload.iat * 1000 < admin.passwordChangedAt.getTime()) {
    throw new AppError('Password was changed. Please sign in again.', 401);
  }
  req.admin = admin;
  next();
});

export const restrictTo =
  (...roles) =>
  (req, _res, next) => {
    if (!roles.includes(req.admin?.role)) return next(new AppError('You do not have permission to do this', 403));
    next();
  };

// Lightweight CSRF defence for cookie auth: browsers cannot add custom headers cross-site without CORS preflight.
export function requireXhr(req, _res, next) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
  if (req.headers['x-requested-with'] !== 'XMLHttpRequest') return next(new AppError('Invalid request', 403));
  next();
}
