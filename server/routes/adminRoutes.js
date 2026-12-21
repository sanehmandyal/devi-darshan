import { Router } from 'express';
import { protect, restrictTo, requireXhr } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { loginLimiter, uploadLimiter } from '../middleware/rateLimiters.js';
import { uploadImage, uploadImages } from '../middleware/upload.js';
import {
  loginRules, passwordRules, bookingUpdateRules, statusRules, settingsRules, serviceRules, destinationRules, faqRules, vehicleRules, testimonialRules, pageRules, createAdminRules,
} from '../validators/index.js';
import * as auth from '../controllers/authController.js';
import * as bookings from '../controllers/bookingController.js';
import * as enquiries from '../controllers/enquiryController.js';
import * as content from '../controllers/contentController.js';
import * as pages from '../controllers/pageController.js';
import { getDashboard } from '../controllers/dashboardController.js';
import * as uploads from '../controllers/uploadController.js';

const router = Router();
router.use(requireXhr);

// Auth (login is the only unauthenticated admin route; there is no public registration)
router.post('/auth/login', loginLimiter, loginRules, validate, auth.login);
router.post('/auth/logout', auth.logout);

// Everything below requires a valid admin session
router.use(protect, restrictTo('admin', 'superadmin'));
router.get('/auth/me', auth.me);
router.put('/auth/password', passwordRules, validate, auth.changePassword);

router.get('/dashboard', getDashboard);

router.get('/bookings/export', bookings.exportBookings);
router.get('/bookings', bookings.listBookings);
router.get('/bookings/:id', bookings.getBooking);
router.put('/bookings/:id', bookingUpdateRules, validate, bookings.updateBooking);
router.patch('/bookings/:id/status', statusRules, validate, bookings.updateBookingStatus);
router.delete('/bookings/:id', bookings.deleteBooking);

router.get('/enquiries', enquiries.listEnquiries);
router.patch('/enquiries/:id', enquiries.updateEnquiry);
router.delete('/enquiries/:id', enquiries.deleteEnquiry);

const mount = (path, ctrl, rules) => {
  router.get(path, ctrl.list);
  router.post(path, rules, validate, ctrl.create);
  router.put(`${path}/:id`, rules, validate, ctrl.update);
  router.delete(`${path}/:id`, ctrl.remove);
};
mount('/services', content.servicesAdmin, serviceRules);
mount('/destinations', content.destinationsAdmin, destinationRules);
mount('/faqs', content.faqsAdmin, faqRules);
mount('/vehicles', content.vehiclesAdmin, vehicleRules);
mount('/testimonials', content.testimonialsAdmin, testimonialRules);

router.get('/pages', pages.listPages);
router.post('/pages', pageRules, validate, pages.createPage);
router.put('/pages/:id', pageRules, validate, pages.updatePage);
router.delete('/pages/:id', pages.deletePage);

router.get('/users', restrictTo('superadmin'), auth.listUsers);
router.post('/users', restrictTo('superadmin'), createAdminRules, validate, auth.createUser);
router.patch('/users/:id', restrictTo('superadmin'), auth.updateUser);
router.delete('/users/:id', restrictTo('superadmin'), auth.deleteUser);

router.get('/settings', content.getAdminSettings);
router.put('/settings', settingsRules, validate, content.updateSettings);

router.post('/uploads', uploadLimiter, (req, res, next) => uploadImage(req, res, (err) => (err ? next(err) : next())), uploads.uploadOne);
router.post('/uploads/multiple', uploadLimiter, (req, res, next) => uploadImages(req, res, (err) => (err ? next(err) : next())), uploads.uploadMany);

router.get('/media', uploads.listMedia);
router.patch('/media/:id', uploads.updateMedia);
router.put('/media/:id', uploadLimiter, (req, res, next) => uploadImage(req, res, (err) => (err ? next(err) : next())), uploads.replaceMedia);
router.delete('/media/:id', uploads.removeMedia);

export default router;
