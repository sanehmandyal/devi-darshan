import { Enquiry } from '../models/Enquiry.js';
import { Destination } from '../models/Destination.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { qInt, qStr } from '../utils/query.js';
import { notifyNewEnquiry } from '../services/emailService.js';
import { notifyEnquiryWhatsApp } from '../services/whatsappService.js';

export const createEnquiry = asyncHandler(async (req, res) => {
  const b = req.body;
  let destination;
  if (b.destinationId) destination = (await Destination.findById(b.destinationId).select('_id'))?._id;
  const enquiry = await Enquiry.create({
    name: b.name, mobile: b.mobile, email: b.email || '', subject: b.subject || '', message: b.message, destination,
  });
  notifyNewEnquiry(enquiry).catch(() => {});
  notifyEnquiryWhatsApp(enquiry).catch(() => {});
  res.status(201).json({ success: true, message: 'Thank you. Your enquiry has been received and we will get back to you.' });
});

export const listEnquiries = asyncHandler(async (req, res) => {
  const page = qInt(req.query.page, 1, 1, 100000);
  const limit = qInt(req.query.limit, 20, 1, 100);
  const status = qStr(req.query.status, 10);
  const filter = ['New', 'Read', 'Resolved'].includes(status) ? { status } : {};
  const [data, total] = await Promise.all([
    Enquiry.find(filter).populate('destination', 'name').sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    Enquiry.countDocuments(filter),
  ]);
  res.json({ success: true, data, pagination: { page, limit, total, pages: Math.max(1, Math.ceil(total / limit)) } });
});

export const updateEnquiry = asyncHandler(async (req, res) => {
  const status = req.body.status;
  if (!['New', 'Read', 'Resolved'].includes(status)) throw new AppError('Invalid status', 400);
  const doc = await Enquiry.findByIdAndUpdate(req.params.id, { status }, { new: true });
  if (!doc) throw new AppError('Enquiry not found', 404);
  res.json({ success: true, data: doc });
});

export const deleteEnquiry = asyncHandler(async (req, res) => {
  const doc = await Enquiry.findByIdAndDelete(req.params.id);
  if (!doc) throw new AppError('Enquiry not found', 404);
  res.json({ success: true, message: 'Enquiry deleted' });
});
