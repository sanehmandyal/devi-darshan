import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { uploadBuffer } from '../services/imageService.js';

export const uploadOne = asyncHandler(async (req, res) => {
  if (!req.file) throw new AppError('No image provided', 400);
  const folder = ['destinations', 'services', 'gallery', 'site'].includes(req.body.folder) ? req.body.folder : 'site';
  const result = await uploadBuffer(req.file.buffer, folder);
  res.status(201).json({ success: true, ...result });
});
