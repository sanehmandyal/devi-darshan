import mongoose from 'mongoose';

const destinationSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    category: { type: String, enum: ['Pilgrimage', 'Sightseeing', 'Nearby'], default: 'Pilgrimage' },
    shortDescription: { type: String, required: true, trim: true, maxlength: 280 },
    description: { type: String, trim: true, maxlength: 4000, default: '' },
    location: { type: String, trim: true, maxlength: 200, default: '' },
    mapQuery: { type: String, trim: true, maxlength: 200, default: '' },
    image: {
      url: { type: String, default: '' },
      publicId: { type: String, default: '' },
      alt: { type: String, default: '' },
      credit: { type: String, default: '' }, // licence / photographer attribution
    },
    isActive: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const Destination = mongoose.model('Destination', destinationSchema);
