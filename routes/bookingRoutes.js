import express from 'express';
import { createBooking, getMyBookings, cancelBooking, getProviderBookings, updateBookingStatus } from '../controllers/bookingController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/').post(protect, createBooking);
router.route('/mybookings').get(protect, getMyBookings);
router.route('/provider').get(protect, getProviderBookings);
router.route('/:id/cancel').put(protect, cancelBooking);
router.route('/:id/status').put(protect, updateBookingStatus);

export default router;
