import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import {
  currentUser,
  googleSignIn,
  linkGoogleAccount,
  login,
  register,
} from '../controllers/authController.js';
import { requireAuth } from '../middleware/auth.js';
import requireObjectBody from '../middleware/requireObjectBody.js';

const router = Router();
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { message: 'Too many authentication attempts. Try again later.' },
});

router.post('/register', authLimiter, requireObjectBody, register);
router.post('/login', authLimiter, requireObjectBody, login);
router.post('/google', authLimiter, requireObjectBody, googleSignIn);
router.post('/google/link', authLimiter, requireObjectBody, linkGoogleAccount);
router.get('/me', requireAuth, currentUser);

export default router;
