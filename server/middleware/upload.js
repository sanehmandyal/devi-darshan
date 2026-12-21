import multer from 'multer';
import { AppError } from '../utils/AppError.js';

const ALLOWED_MIMES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/svg+xml'];
const ALLOWED_EXT = /\.(jpe?g|png|webp|avif|svg)$/i;

const fileFilter = (_req, file, cb) => {
  if (ALLOWED_MIMES.includes(file.mimetype) && ALLOWED_EXT.test(file.originalname || '')) {
    return cb(null, true);
  }
  cb(new AppError('Only JPG, JPEG, PNG, WebP, AVIF or SVG images are allowed', 400));
};

const base = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 10 },
  fileFilter,
});

export const uploadImage = base.single('image');
export const uploadImages = base.array('images', 10);
