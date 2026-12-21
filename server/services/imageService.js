import mongoose from 'mongoose';
import { cloudinary, cloudinaryConfigured } from '../config/cloudinary.js';
import { MediaAsset } from '../models/MediaAsset.js';
import { AppError } from '../utils/AppError.js';

const VALID_FOLDERS = ['destinations', 'services', 'vehicles', 'gallery', 'pages', 'site', 'testimonials', 'banners'];

export function normalizeFolder(folder) {
  return VALID_FOLDERS.includes(folder) ? folder : 'site';
}

export function sanitizeSvgBuffer(buffer) {
  const raw = buffer.toString('utf8');
  if (!/<svg[\s>]/i.test(raw)) {
    throw new AppError('Invalid SVG file', 400);
  }
  const clean = raw
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/<foreignObject[\s\S]*?>[\s\S]*?<\/foreignObject>/gi, '')
    .replace(/<(iframe|object|embed|applet)[\s\S]*?>[\s\S]*?<\/\1>/gi, '')
    .replace(/<(iframe|object|embed|applet)[^>]*\/?>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(['"])[\s\S]*?\1/gi, '')
    .replace(/\son[a-z]+\s*=\s*[^\s>]+/gi, '')
    .replace(/javascript\s*:/gi, '')
    .replace(/data\s*:\s*text\/html/gi, '');
  return Buffer.from(clean, 'utf8');
}

function uploadToCloudinary(buffer, folder, isSvg) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: `devi-darshan/${folder}`, resource_type: 'image', ...(isSvg ? { format: 'svg' } : {}) },
      (err, result) =>
        err
          ? reject(new AppError('Image upload failed', 502))
          : resolve({ url: result.secure_url, publicId: result.public_id, width: result.width || null, height: result.height || null })
    );
    stream.end(buffer);
  });
}

export async function storeMediaFile({ file, folder = 'site', title = '', alt = '', description = '', adminId }) {
  const safeFolder = normalizeFolder(folder);
  const isSvg = file.mimetype === 'image/svg+xml';
  const buffer = isSvg ? sanitizeSvgBuffer(file.buffer) : file.buffer;

  if (cloudinaryConfigured) {
    const up = await uploadToCloudinary(buffer, safeFolder, isSvg);
    const asset = await MediaAsset.create({
      filename: file.originalname,
      originalName: file.originalname,
      mimeType: file.mimetype,
      size: buffer.length,
      folder: safeFolder,
      title: title || file.originalname.replace(/\.[^.]+$/, ''),
      alt: alt || '',
      description: description || '',
      width: up.width,
      height: up.height,
      url: up.url,
      publicId: up.publicId,
      storage: 'cloudinary',
      uploadedBy: adminId,
    });
    return asset;
  }

  // Persistent MongoDB storage fallback (works across restarts/redeploys with zero external setup)
  const id = new mongoose.Types.ObjectId();
  const asset = await MediaAsset.create({
    _id: id,
    filename: file.originalname,
    originalName: file.originalname,
    mimeType: file.mimetype,
    size: buffer.length,
    folder: safeFolder,
    title: title || file.originalname.replace(/\.[^.]+$/, ''),
    alt: alt || '',
    description: description || '',
    url: `/api/media/${id}`,
    publicId: '',
    storage: 'mongodb',
    data: buffer,
    uploadedBy: adminId,
  });
  const obj = asset.toObject();
  delete obj.data;
  return obj;
}

export async function replaceMediaFile(id, file) {
  const asset = await MediaAsset.findById(id).select('+data');
  if (!asset) throw new AppError('Media asset not found', 404);
  const isSvg = file.mimetype === 'image/svg+xml';
  const buffer = isSvg ? sanitizeSvgBuffer(file.buffer) : file.buffer;

  if (cloudinaryConfigured) {
    if (asset.publicId) await deleteImage(asset.publicId);
    const up = await uploadToCloudinary(buffer, asset.folder || 'site', isSvg);
    asset.url = up.url;
    asset.publicId = up.publicId;
    asset.width = up.width;
    asset.height = up.height;
    asset.storage = 'cloudinary';
    asset.data = undefined;
  } else {
    asset.storage = 'mongodb';
    asset.url = `/api/media/${asset._id}?v=${Date.now()}`;
    asset.publicId = '';
    asset.data = buffer;
  }
  asset.filename = file.originalname;
  asset.originalName = file.originalname;
  asset.mimeType = file.mimetype;
  asset.size = buffer.length;
  await asset.save();
  const obj = asset.toObject();
  delete obj.data;
  return obj;
}

export async function deleteImage(publicId) {
  if (!cloudinaryConfigured || !publicId) return;
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (err) {
    console.warn('Cloudinary delete failed:', err.message);
  }
}

export async function deleteMediaAsset(id) {
  const asset = await MediaAsset.findByIdAndDelete(id);
  if (!asset) throw new AppError('Media asset not found', 404);
  if (asset.publicId) await deleteImage(asset.publicId);
  return asset;
}
