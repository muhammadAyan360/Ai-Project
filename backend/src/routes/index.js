import { Router } from 'express';

const router = Router();

// ── Health check ─────────────────────────────────────────────────────────────
router.get('/health', (_req, res) => {
  res.json({ success: true, message: 'API is running', timestamp: new Date().toISOString() });
});

// ── Feature routes (add as features are built) ────────────────────────────────
import authRoutes from './authRoutes.js';
import profileRoutes from './profileRoutes.js';
import planRoutes from './planRoutes.js';
import chatRoutes from './chatRoutes.js';
import progressRoutes from './progressRoutes.js';
import adminRoutes from './adminRoutes.js';

router.use('/auth', authRoutes);
router.use('/profile', profileRoutes);
router.use('/plan', planRoutes);
router.use('/chat', chatRoutes);
router.use('/progress', progressRoutes);
router.use('/admin', adminRoutes);

export default router;
