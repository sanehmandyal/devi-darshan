import { Router } from 'express';
import { validate } from '../middleware/validate.js';
import { formLimiter } from '../middleware/rateLimiters.js';
import { bookingRules, enquiryRules } from '../validators/index.js';
import { createBooking } from '../controllers/bookingController.js';
import { createEnquiry } from '../controllers/enquiryController.js';
import { getPublicSite } from '../controllers/contentController.js';

const router = Router();
router.get('/public/site', getPublicSite);
router.post('/bookings', formLimiter, bookingRules, validate, createBooking);
router.post('/enquiries', formLimiter, enquiryRules, validate, createEnquiry);
export default router;
