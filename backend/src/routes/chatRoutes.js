import { Router } from 'express';
import { getChatHistory, sendMessage } from '../controllers/chatController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

// GET /api/chat
router.get('/', protect, getChatHistory);

// POST /api/chat/message
router.post('/message', protect, sendMessage);

export default router;
