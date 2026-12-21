import { Router } from 'express';
import { validate } from '../middleware/validate.js';
import { formLimiter } from '../middleware/rateLimiters.js';
import { bookingRules, enquiryRules } from '../validators/index.js';
import { createBooking } from '../controllers/bookingController.js';
import { createEnquiry } from '../controllers/enquiryController.js';
import { getPublicSite } from '../controllers/contentController.js';
import { getPublicPageBySlug } from '../controllers/pageController.js';
import { servePublicMedia } from '../controllers/uploadController.js';

const router = Router();
router.get('/public/site', getPublicSite);
router.get('/public/pages/:slug', getPublicPageBySlug);
router.get('/media/:id', servePublicMedia);
router.post('/bookings', formLimiter, bookingRules, validate, createBooking);
router.post('/enquiries', formLimiter, enquiryRules, validate, createEnquiry);
export default router;
