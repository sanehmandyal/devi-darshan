import { cloudinary, cloudinaryConfigured } from '../config/cloudinary.js';
import { AppError } from '../utils/AppError.js';

export function uploadBuffer(buffer, folder = 'devi-darshan') {
  if (!cloudinaryConfigured) {
    throw new AppError('Image uploads are not configured. Add Cloudinary credentials, or paste an image URL instead.', 503);
  }
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: `devi-darshan/${folder}`, resource_type: 'image' },
      (err, result) => (err ? reject(new AppError('Image upload failed', 502)) : resolve({ url: result.secure_url, publicId: result.public_id }))
    );
    stream.end(buffer);
  });
}

export async function deleteImage(publicId) {
  if (!cloudinaryConfigured || !publicId) return;
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (err) {
    console.warn('Cloudinary delete failed:', err.message);
  }
}
