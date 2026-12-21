import { MediaAsset } from '../models/MediaAsset.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { escapeRegex, qInt, qStr } from '../utils/query.js';
import { deleteMediaAsset, replaceMediaFile, storeMediaFile } from '../services/imageService.js';

export const uploadOne = asyncHandler(async (req, res) => {
  if (!req.file) throw new AppError('No image provided', 400);
  const asset = await storeMediaFile({
    file: req.file,
    folder: req.body.folder,
    title: req.body.title,
    alt: req.body.alt,
    description: req.body.description,
    adminId: req.admin?._id,
  });
  res.status(201).json({ success: true, url: asset.url, publicId: asset.publicId || '', asset });
});

export const uploadMany = asyncHandler(async (req, res) => {
  if (!req.files?.length) throw new AppError('No images provided', 400);
  const assets = [];
  for (const file of req.files) {
    // eslint-disable-next-line no-await-in-loop
    const asset = await storeMediaFile({
      file,
      folder: req.body.folder,
      adminId: req.admin?._id,
    });
    assets.push(asset);
  }
  res.status(201).json({ success: true, data: assets });
});

export const listMedia = asyncHandler(async (req, res) => {
  const page = qInt(req.query.page, 1, 1, 10000);
  const limit = qInt(req.query.limit, 40, 1, 100);
  const filter = {};
  const folder = qStr(req.query.folder, 30);
  if (folder && folder !== 'all') filter.folder = folder;
  const format = qStr(req.query.format, 20);
  if (format && format !== 'all') filter.mimeType = new RegExp(escapeRegex(format), 'i');
  const q = qStr(req.query.q, 80);
  if (q) {
    const rx = new RegExp(escapeRegex(q), 'i');
    filter.$or = [{ title: rx }, { originalName: rx }, { alt: rx }, { description: rx }];
  }

  const [data, total] = await Promise.all([
    MediaAsset.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    MediaAsset.countDocuments(filter),
  ]);
  res.json({ success: true, data, pagination: { page, limit, total, pages: Math.max(1, Math.ceil(total / limit)) } });
});

export const updateMedia = asyncHandler(async (req, res) => {
  const allowed = ['title', 'alt', 'description', 'folder'];
  const patch = Object.fromEntries(allowed.filter((k) => req.body[k] !== undefined).map((k) => [k, req.body[k]]));
  const asset = await MediaAsset.findByIdAndUpdate(req.params.id, patch, { new: true, runValidators: true }).lean();
  if (!asset) throw new AppError('Media asset not found', 404);
  res.json({ success: true, data: asset });
});

export const replaceMedia = asyncHandler(async (req, res) => {
  if (!req.file) throw new AppError('No image provided', 400);
  const asset = await replaceMediaFile(req.params.id, req.file);
  res.json({ success: true, data: asset });
});

export const removeMedia = asyncHandler(async (req, res) => {
  await deleteMediaAsset(req.params.id);
  res.json({ success: true, message: 'Media deleted' });
});

export const servePublicMedia = asyncHandler(async (req, res) => {
  const asset = await MediaAsset.findById(req.params.id).select('+data').lean();
  if (!asset) throw new AppError('Media not found', 404);
  if (asset.storage === 'cloudinary' && asset.url) {
    return res.redirect(302, asset.url);
  }
  if (!asset.data) throw new AppError('Media data missing', 404);
  const buf = Buffer.isBuffer(asset.data) ? asset.data : Buffer.from(asset.data.buffer || asset.data);
  res.set({
    'Content-Type': asset.mimeType,
    'Content-Length': String(buf.length),
    'Cache-Control': 'public, max-age=31536000, immutable',
    'X-Content-Type-Options': 'nosniff',
    ...(asset.mimeType === 'image/svg+xml' ? { 'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'" } : {}),
  });
  res.send(buf);
});
