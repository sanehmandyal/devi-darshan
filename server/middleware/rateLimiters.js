import rateLimit from 'express-rate-limit';

const make = (windowMs, limit, message) =>
  rateLimit({
    windowMs,
    limit,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { success: false, message },
  });

export const apiLimiter = make(15 * 60 * 1000, 400, 'Too many requests. Please try again shortly.');
export const loginLimiter = make(15 * 60 * 1000, 10, 'Too many login attempts. Please try again in 15 minutes.');
export const formLimiter = make(60 * 60 * 1000, 15, 'Too many submissions from this device. Please call us instead or try again later.');
export const uploadLimiter = make(15 * 60 * 1000, 60, 'Too many uploads. Please wait a few minutes.');
