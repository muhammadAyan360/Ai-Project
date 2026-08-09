import { Router } from 'express';
import { getStats, getUsers, getPlans, getChats } from '../controllers/adminController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = Router();

// Apply protect and authorize('admin') to all routes in this file
router.use(protect);
router.use(authorize('admin'));

router.get('/stats', getStats);
router.get('/users', getUsers);
router.get('/plans', getPlans);
router.get('/chats', getChats);

export default router;
