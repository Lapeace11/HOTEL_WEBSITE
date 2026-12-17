import { Router } from 'express';
import { createRoom, deleteRoom, getAvailableRooms, getRoom, getRooms, updateRoom } from '../controllers/roomController.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';
import requireObjectBody from '../middleware/requireObjectBody.js';

const router = Router();

router.get('/', getRooms);
router.get('/availability', getAvailableRooms);
router.get('/:id', getRoom);
router.post('/', requireAuth, requireAdmin, requireObjectBody, createRoom);
router.put('/:id', requireAuth, requireAdmin, requireObjectBody, updateRoom);
router.delete('/:id', requireAuth, requireAdmin, deleteRoom);

export default router;
