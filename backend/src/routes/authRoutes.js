import { Router } from 'express';
import { register, login, getMe } from '../controllers/authController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = Router();

// ── Public ────────────────────────────────────────────────────────────────────
router.post('/register', register);
router.post('/login', login);

// ── Protected ─────────────────────────────────────────────────────────────────
router.get('/me', protect, getMe);

// ── Role-restricted demo (admin only) ─────────────────────────────────────────
router.get('/admin', protect, authorize('admin'), (_req, res) => {
  res.status(200).json({ success: true, message: 'Admin access granted' });
});

export default router;
