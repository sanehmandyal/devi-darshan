import { body } from 'express-validator';
import { TRIP_TYPES, BOOKING_STATUSES } from '../models/Booking.js';

// Normalise Indian mobile numbers: "+91 99539 36573" -> "9953936573"
export function normalizeMobile(v) {
  const digits = String(v ?? '').replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) return digits.slice(1);
  return digits;
}

const todayIST = () => new Date(Date.now() + 5.5 * 3600 * 1000).toISOString().slice(0, 10);

const mobile = (field = 'mobile') =>
  body(field)
    .customSanitizer(normalizeMobile)
    .matches(/^[6-9]\d{9}$/)
    .withMessage('Enter a valid 10-digit Indian mobile number');

export const bookingRules = [
  body('fullName').isString().trim().isLength({ min: 2, max: 80 }).withMessage('Full name must be 2 to 80 characters'),
  mobile(),
  body('pickupLocation').isString().trim().isLength({ min: 2, max: 200 }).withMessage('Pickup location is required'),
  body('dropLocation').isString().trim().isLength({ min: 2, max: 200 }).withMessage('Drop location is required'),
  body('journeyDate')
    .isISO8601({ strict: true, strictSeparator: true })
    .withMessage('Enter a valid journey date')
    .bail()
    .custom((v) => v.slice(0, 10) >= todayIST())
    .withMessage('Journey date cannot be in the past'),
  body('journeyTime').matches(/^([01]\d|2[0-3]):[0-5]\d$/).withMessage('Enter a valid journey time'),
  body('tripType').isIn(TRIP_TYPES).withMessage('Select a valid trip type'),
  body('passengers').isInt({ min: 1, max: 60 }).withMessage('Passengers must be between 1 and 60').toInt(),
  body('vehiclePreference').optional({ values: 'falsy' }).isString().trim().isLength({ max: 80 }),
  body('additionalRequirements').optional({ values: 'falsy' }).isString().trim().isLength({ max: 1000 }).withMessage('Additional requirements are too long'),
  body('destinationId').optional({ values: 'falsy' }).isMongoId(),
];

export const bookingUpdateRules = [
  body('fullName').optional().isString().trim().isLength({ min: 2, max: 80 }),
  body('mobile').optional().customSanitizer(normalizeMobile).matches(/^[6-9]\d{9}$/).withMessage('Enter a valid 10-digit Indian mobile number'),
  body('pickupLocation').optional().isString().trim().isLength({ min: 2, max: 200 }),
  body('dropLocation').optional().isString().trim().isLength({ min: 2, max: 200 }),
  body('journeyDate').optional().isISO8601().withMessage('Enter a valid journey date'),
  body('journeyTime').optional().matches(/^([01]\d|2[0-3]):[0-5]\d$/),
  body('tripType').optional().isIn(TRIP_TYPES),
  body('passengers').optional().isInt({ min: 1, max: 60 }).toInt(),
  body('vehiclePreference').optional().isString().trim().isLength({ max: 80 }),
  body('additionalRequirements').optional().isString().trim().isLength({ max: 1000 }),
  body('adminNotes').optional().isString().trim().isLength({ max: 1000 }),
  body('status').optional().isIn(BOOKING_STATUSES),
];

export const statusRules = [body('status').isIn(BOOKING_STATUSES).withMessage('Invalid status')];

export const enquiryRules = [
  body('name').isString().trim().isLength({ min: 2, max: 80 }).withMessage('Name must be 2 to 80 characters'),
  mobile(),
  body('email').optional({ values: 'falsy' }).isEmail().withMessage('Enter a valid email address').normalizeEmail(),
  body('subject').optional({ values: 'falsy' }).isString().trim().isLength({ max: 120 }),
  body('message').isString().trim().isLength({ min: 5, max: 2000 }).withMessage('Message must be 5 to 2000 characters'),
  body('destinationId').optional({ values: 'falsy' }).isMongoId(),
];

export const loginRules = [
  body('email').isString().trim().toLowerCase().isEmail().withMessage('Enter a valid email'),
  body('password').isString().isLength({ min: 1, max: 200 }).withMessage('Password is required'),
];

export const passwordRules = [
  body('currentPassword').isString().notEmpty().withMessage('Current password is required'),
  body('newPassword')
    .isString()
    .isLength({ min: 10, max: 128 })
    .withMessage('New password must be at least 10 characters')
    .matches(/[A-Za-z]/)
    .withMessage('New password must contain a letter')
    .matches(/\d/)
    .withMessage('New password must contain a number'),
];

const urlOrEmpty = (field) =>
  body(field)
    .optional({ values: 'falsy' })
    .custom((v) => /^(https?:\/\/|\/)[^\s]*$/i.test(v))
    .withMessage(`${field} must be an http(s) URL`);

export const settingsRules = [
  body('contact.phone').optional().matches(/^\+?\d{10,14}$/).withMessage('Phone must be digits with optional +'),
  body('contact.whatsappNumber').optional().matches(/^\d{10,14}$/).withMessage('WhatsApp number must be digits only, with country code (e.g. 919953936573)'),
  body('contact.whatsappEnabled').optional().isBoolean().toBoolean(),
  body('notifications.notificationEmail').optional({ values: 'falsy' }).isEmail().withMessage('Enter a valid notification email'),
  body('notifications.bookingEmailEnabled').optional().isBoolean().toBoolean(),
  body('business.email').optional({ values: 'falsy' }).isEmail().withMessage('Enter a valid business email'),
  urlOrEmpty('business.googleMapsUrl'),
  urlOrEmpty('business.logoUrl'),
  urlOrEmpty('social.facebook'),
  urlOrEmpty('social.instagram'),
  urlOrEmpty('social.youtube'),
  urlOrEmpty('social.x'),
  urlOrEmpty('home.heroImage'),
  urlOrEmpty('about.image'),
  urlOrEmpty('siteUrl'),
  body('seo.*.title').optional().isLength({ max: 70 }).withMessage('SEO title max 70 characters'),
  body('seo.*.description').optional().isLength({ max: 170 }).withMessage('SEO description max 170 characters'),
  body('seo.*.keywords').optional().isLength({ max: 300 }).withMessage('SEO keywords max 300 characters'),
];

export const serviceRules = [
  body('title').optional().isString().trim().isLength({ min: 2, max: 100 }),
  body('shortDescription').optional().isString().trim().isLength({ min: 2, max: 240 }),
  body('image.url').optional({ values: 'falsy' }).custom((v) => /^(https?:\/\/|\/)[^\s]*$/i.test(v)).withMessage('Image must be an http(s) URL'),
  body('order').optional().isInt({ min: 0, max: 9999 }).toInt(),
];
export const destinationRules = [
  body('name').optional().isString().trim().isLength({ min: 2, max: 100 }),
  body('shortDescription').optional().isString().trim().isLength({ min: 2, max: 280 }),
  body('category').optional().isIn(['Pilgrimage', 'Sightseeing', 'Nearby']),
  body('image.url').optional({ values: 'falsy' }).custom((v) => /^(https?:\/\/|\/)[^\s]*$/i.test(v)).withMessage('Image must be an http(s) URL'),
  body('order').optional().isInt({ min: 0, max: 9999 }).toInt(),
];
export const vehicleRules = [
  body('name').optional().isString().trim().isLength({ min: 2, max: 100 }),
  body('category').optional().isString().trim().isLength({ max: 50 }),
  body('image.url').optional({ values: 'falsy' }).custom((v) => /^(https?:\/\/|\/)[^\s]*$/i.test(v)).withMessage('Image must be an http(s) URL'),
  body('order').optional().isInt({ min: 0, max: 9999 }).toInt(),
];
export const testimonialRules = [
  body('name').isString().trim().isLength({ min: 2, max: 80 }).withMessage('Customer name is required'),
  body('quote').isString().trim().isLength({ min: 5, max: 600 }).withMessage('Quote must be 5 to 600 characters'),
  body('image.url').optional({ values: 'falsy' }).custom((v) => /^(https?:\/\/|\/)[^\s]*$/i.test(v)).withMessage('Image must be an http(s) URL'),
  body('order').optional().isInt({ min: 0, max: 9999 }).toInt(),
];
export const pageRules = [
  body('title').isString().trim().isLength({ min: 2, max: 120 }).withMessage('Page title is required'),
  body('status').optional().isIn(['draft', 'published']),
];
export const createAdminRules = [
  body('name').isString().trim().isLength({ min: 2, max: 80 }).withMessage('Name is required'),
  body('email').isString().trim().toLowerCase().isEmail().withMessage('Valid email is required'),
  body('password')
    .isString()
    .isLength({ min: 10, max: 128 })
    .withMessage('Password must be at least 10 characters')
    .matches(/[A-Za-z]/)
    .withMessage('Password must contain a letter')
    .matches(/\d/)
    .withMessage('Password must contain a number'),
];
export const faqRules = [
  body('question').optional().isString().trim().isLength({ min: 3, max: 250 }),
  body('answer').optional().isString().trim().isLength({ min: 2, max: 2000 }),
  body('order').optional().isInt({ min: 0, max: 9999 }).toInt(),
];
