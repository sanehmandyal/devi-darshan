import { Booking, BOOKING_STATUSES } from '../models/Booking.js';
import { Destination } from '../models/Destination.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { escapeRegex, qInt, qStr } from '../utils/query.js';
import { toCsv } from '../utils/csv.js';
import { notifyNewBooking } from '../services/emailService.js';
import { notifyBookingWhatsApp } from '../services/whatsappService.js';

const EDITABLE = [
  'fullName', 'mobile', 'pickupLocation', 'dropLocation', 'journeyDate', 'journeyTime',
  'tripType', 'passengers', 'vehiclePreference', 'additionalRequirements', 'adminNotes',
];

// ---------- Public ----------
export const createBooking = asyncHandler(async (req, res) => {
  const b = req.body;
  let destination;
  if (b.destinationId) {
    const d = await Destination.findById(b.destinationId).select('_id');
    destination = d?._id;
  }
  const booking = await Booking.create({
    fullName: b.fullName,
    mobile: b.mobile,
    pickupLocation: b.pickupLocation,
    dropLocation: b.dropLocation,
    journeyDate: new Date(`${b.journeyDate.slice(0, 10)}T00:00:00.000Z`),
    journeyTime: b.journeyTime,
    tripType: b.tripType,
    passengers: b.passengers,
    vehiclePreference: b.vehiclePreference || '',
    additionalRequirements: b.additionalRequirements || '',
    destination,
    statusHistory: [{ status: 'Pending' }],
  });

  // Fire-and-forget: notification failures must never fail the booking request.
  notifyNewBooking(booking).catch(() => {});
  notifyBookingWhatsApp(booking).catch(() => {});

  res.status(201).json({
    success: true,
    message: 'Your booking request has been received. It is not confirmed until our team contacts you.',
    booking: {
      bookingId: booking.bookingId,
      status: booking.status,
      fullName: booking.fullName,
      mobile: booking.mobile,
      pickupLocation: booking.pickupLocation,
      dropLocation: booking.dropLocation,
      journeyDate: booking.journeyDate,
      journeyTime: booking.journeyTime,
      tripType: booking.tripType,
      passengers: booking.passengers,
    },
  });
});

// ---------- Admin ----------
function buildFilter(query) {
  const filter = {};
  const status = qStr(query.status, 20);
  if (BOOKING_STATUSES.includes(status)) filter.status = status;

  const q = qStr(query.q, 80);
  if (q) {
    const rx = new RegExp(escapeRegex(q), 'i');
    filter.$or = [{ bookingId: rx }, { fullName: rx }, { mobile: rx }, { pickupLocation: rx }, { dropLocation: rx }];
  }
  const from = qStr(query.dateFrom, 10);
  const to = qStr(query.dateTo, 10);
  const dateRe = /^\d{4}-\d{2}-\d{2}$/;
  if (dateRe.test(from) || dateRe.test(to)) {
    filter.journeyDate = {};
    if (dateRe.test(from)) filter.journeyDate.$gte = new Date(`${from}T00:00:00.000Z`);
    if (dateRe.test(to)) filter.journeyDate.$lte = new Date(`${to}T23:59:59.999Z`);
  }
  return filter;
}

export const listBookings = asyncHandler(async (req, res) => {
  const page = qInt(req.query.page, 1, 1, 100000);
  const limit = qInt(req.query.limit, 20, 1, 100);
  const filter = buildFilter(req.query);
  const sortKey = qStr(req.query.sort, 20) === 'journeyDate' ? { journeyDate: -1, createdAt: -1 } : { createdAt: -1 };
  const [data, total] = await Promise.all([
    Booking.find(filter).sort(sortKey).skip((page - 1) * limit).limit(limit).lean(),
    Booking.countDocuments(filter),
  ]);
  res.json({ success: true, data, pagination: { page, limit, total, pages: Math.max(1, Math.ceil(total / limit)) } });
});

export const getBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id).populate('destination', 'name').lean();
  if (!booking) throw new AppError('Booking not found', 404);
  res.json({ success: true, data: booking });
});

export const updateBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id);
  if (!booking) throw new AppError('Booking not found', 404);
  for (const key of EDITABLE) if (req.body[key] !== undefined) booking[key] = req.body[key];
  if (req.body.journeyDate) booking.journeyDate = new Date(`${String(req.body.journeyDate).slice(0, 10)}T00:00:00.000Z`);
  if (req.body.status && req.body.status !== booking.status) {
    booking.status = req.body.status;
    booking.statusHistory.push({ status: req.body.status, changedBy: req.admin._id });
  }
  await booking.save();
  res.json({ success: true, data: booking });
});

export const updateBookingStatus = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id);
  if (!booking) throw new AppError('Booking not found', 404);
  if (booking.status !== req.body.status) {
    booking.status = req.body.status;
    booking.statusHistory.push({ status: req.body.status, changedBy: req.admin._id });
    await booking.save();
  }
  res.json({ success: true, data: booking });
});

export const deleteBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findByIdAndDelete(req.params.id);
  if (!booking) throw new AppError('Booking not found', 404);
  res.json({ success: true, message: 'Booking deleted' });
});

export const exportBookings = asyncHandler(async (req, res) => {
  const rows = await Booking.find(buildFilter(req.query)).sort({ createdAt: -1 }).limit(10000).lean();
  const day = (d) => (d ? new Date(d).toISOString().slice(0, 10) : '');
  const csv = toCsv(rows, [
    { label: 'Booking ID', value: (r) => r.bookingId },
    { label: 'Status', value: (r) => r.status },
    { label: 'Customer', value: (r) => r.fullName },
    { label: 'Mobile', value: (r) => r.mobile },
    { label: 'Pickup', value: (r) => r.pickupLocation },
    { label: 'Drop', value: (r) => r.dropLocation },
    { label: 'Journey Date', value: (r) => day(r.journeyDate) },
    { label: 'Journey Time', value: (r) => r.journeyTime },
    { label: 'Trip Type', value: (r) => r.tripType },
    { label: 'Passengers', value: (r) => r.passengers },
    { label: 'Vehicle Preference', value: (r) => r.vehiclePreference },
    { label: 'Requirements', value: (r) => r.additionalRequirements },
    { label: 'Admin Notes', value: (r) => r.adminNotes },
    { label: 'Requested On', value: (r) => new Date(r.createdAt).toISOString() },
  ]);
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="bookings-${day(new Date())}.csv"`);
  res.send(csv);
});
