import { Router } from 'express';
import { getProgressLogs, logProgress } from '../controllers/progressController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

// GET /api/progress
router.get('/', protect, getProgressLogs);

// POST /api/progress
router.post('/', protect, logProgress);

export default router;
