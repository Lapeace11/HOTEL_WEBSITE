import { Router } from 'express';
import {
  cancelBooking,
  createBooking,
  getAllBookings,
  getMyBookings,
  updateBookingStatus,
} from '../controllers/bookingController.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';
import requireObjectBody from '../middleware/requireObjectBody.js';

const router = Router();

router.use(requireAuth);
router.post('/', requireObjectBody, createBooking);
router.get('/my-bookings', getMyBookings);
router.get('/', requireAdmin, getAllBookings);
router.patch('/:id/cancel', cancelBooking);
router.patch('/:id/status', requireAdmin, requireObjectBody, updateBookingStatus);

export default router;
