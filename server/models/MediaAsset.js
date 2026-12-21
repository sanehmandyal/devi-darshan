import mongoose from 'mongoose';

const mediaAssetSchema = new mongoose.Schema(
  {
    filename: { type: String, required: true, trim: true, maxlength: 180 },
    originalName: { type: String, required: true, trim: true, maxlength: 180 },
    mimeType: { type: String, required: true, trim: true },
    size: { type: Number, required: true },
    folder: { type: String, trim: true, default: 'site' },
    title: { type: String, trim: true, maxlength: 140, default: '' },
    alt: { type: String, trim: true, maxlength: 200, default: '' },
    description: { type: String, trim: true, maxlength: 400, default: '' },
    width: { type: Number, default: null },
    height: { type: Number, default: null },
    url: { type: String, default: '' },
    publicId: { type: String, default: '' },
    storage: { type: String, enum: ['mongodb', 'cloudinary'], default: 'mongodb' },
    data: { type: Buffer, select: false },
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
  },
  { timestamps: true }
);

export const MediaAsset = mongoose.model('MediaAsset', mediaAssetSchema);
