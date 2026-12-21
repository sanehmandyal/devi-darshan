import multer from 'multer';
import { AppError } from '../utils/AppError.js';

export const uploadImage = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) => {
    if (['image/jpeg', 'image/png', 'image/webp', 'image/avif'].includes(file.mimetype)) return cb(null, true);
    cb(new AppError('Only JPG, PNG, WebP or AVIF images are allowed', 400));
  },
}).single('image');
