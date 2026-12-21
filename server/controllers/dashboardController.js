import { Booking, BOOKING_STATUSES } from '../models/Booking.js';
import { Enquiry } from '../models/Enquiry.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getDashboard = asyncHandler(async (_req, res) => {
  const [grouped, total, recentBookings, recentEnquiries, newEnquiries] = await Promise.all([
    Booking.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Booking.countDocuments(),
    Booking.find().sort({ createdAt: -1 }).limit(6).lean(),
    Enquiry.find().sort({ createdAt: -1 }).limit(6).lean(),
    Enquiry.countDocuments({ status: 'New' }),
  ]);
  const counts = Object.fromEntries(BOOKING_STATUSES.map((s) => [s, 0]));
  for (const g of grouped) counts[g._id] = g.count;
  res.json({ success: true, stats: { total, ...counts, newEnquiries }, recentBookings, recentEnquiries });
});
