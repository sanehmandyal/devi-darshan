import mongoose from 'mongoose';

const serviceSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 100 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    shortDescription: { type: String, required: true, trim: true, maxlength: 240 },
    description: { type: String, trim: true, maxlength: 3000, default: '' },
    icon: { type: String, trim: true, default: 'Car' }, // lucide icon name
    image: { url: { type: String, default: '' }, publicId: { type: String, default: '' }, alt: { type: String, default: '' } },
    tripType: { type: String, default: '' }, // pre-selects booking trip type
    // Owner must confirm before the website presents it as available.
    availabilityConfirmed: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const Service = mongoose.model('Service', serviceSchema);
