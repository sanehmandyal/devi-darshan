import mongoose from 'mongoose';
import { generateBookingId } from '../utils/bookingId.js';

export const TRIP_TYPES = ['One Way', 'Round Trip', 'Local Travel', 'Temple Tour', 'Outstation'];
export const BOOKING_STATUSES = ['Pending', 'Confirmed', 'Completed', 'Cancelled'];

const bookingSchema = new mongoose.Schema(
  {
    bookingId: { type: String, unique: true, index: true },
    fullName: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    mobile: { type: String, required: true, trim: true, match: /^[6-9]\d{9}$/ },
    pickupLocation: { type: String, required: true, trim: true, maxlength: 200 },
    dropLocation: { type: String, required: true, trim: true, maxlength: 200 },
    journeyDate: { type: Date, required: true, index: true },
    journeyTime: { type: String, required: true, match: /^([01]\d|2[0-3]):[0-5]\d$/ },
    tripType: { type: String, required: true, enum: TRIP_TYPES },
    passengers: { type: Number, required: true, min: 1, max: 60 },
    vehiclePreference: { type: String, trim: true, maxlength: 80, default: '' },
    additionalRequirements: { type: String, trim: true, maxlength: 1000, default: '' },
    destination: { type: mongoose.Schema.Types.ObjectId, ref: 'Destination' },
    status: { type: String, enum: BOOKING_STATUSES, default: 'Pending', index: true },
    adminNotes: { type: String, trim: true, maxlength: 1000, default: '' },
    statusHistory: [
      {
        status: String,
        changedAt: { type: Date, default: Date.now },
        changedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
        _id: false,
      },
    ],
  },
  { timestamps: true }
);

bookingSchema.index({ createdAt: -1 });

bookingSchema.pre('validate', async function () {
  if (this.bookingId) return;
  // Retry on the (very unlikely) collision
  for (let i = 0; i < 5; i += 1) {
    const candidate = generateBookingId();
    // eslint-disable-next-line no-await-in-loop
    const exists = await this.constructor.exists({ bookingId: candidate });
    if (!exists) {
      this.bookingId = candidate;
      return;
    }
  }
  throw new Error('Could not generate a unique booking ID');
});

export const Booking = mongoose.model('Booking', bookingSchema);
