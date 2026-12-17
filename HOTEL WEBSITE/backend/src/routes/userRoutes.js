import { Router } from 'express';
import { getUsers } from '../controllers/userController.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';

const router = Router();

router.get('/', requireAuth, requireAdmin, getUsers);

export default router;
