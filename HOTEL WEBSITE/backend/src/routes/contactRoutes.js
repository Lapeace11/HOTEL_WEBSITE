import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { createContactInquiry, getContactInquiries } from '../controllers/contactController.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';
import requireObjectBody from '../middleware/requireObjectBody.js';

const router = Router();
const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { message: 'Too many messages were submitted. Try again later.' },
});

router.post('/', contactLimiter, requireObjectBody, createContactInquiry);
router.get('/', requireAuth, requireAdmin, getContactInquiries);

export default router;
