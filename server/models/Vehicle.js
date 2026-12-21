import mongoose from 'mongoose';

const vehicleSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    category: { type: String, trim: true, maxlength: 50, default: 'Sedan' },
    seats: { type: String, trim: true, maxlength: 40, default: '4 Passengers' },
    luggage: { type: String, trim: true, maxlength: 40, default: '2-3 Bags' },
    ac: { type: String, trim: true, maxlength: 40, default: 'AC & Heater' },
    idealFor: { type: String, trim: true, maxlength: 160, default: '' },
    description: { type: String, trim: true, maxlength: 1000, default: '' },
    features: { type: [String], default: [] },
    image: { url: { type: String, default: '' }, publicId: { type: String, default: '' }, alt: { type: String, default: '' } },
    isActive: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const Vehicle = mongoose.model('Vehicle', vehicleSchema);
