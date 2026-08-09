import { Router } from 'express';
import { getPlan, generatePlan } from '../controllers/planController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

// GET /api/plan
router.get('/', protect, getPlan);

// POST /api/plan/generate
router.post('/generate', protect, generatePlan);

export default router;
