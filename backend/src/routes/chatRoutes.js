import { Router } from 'express';
import chatController from '../controllers/chatController.js';
import { auth } from '../middleware/auth.js';
import { chatRateLimiter } from '../middleware/rateLimiter.js';

const router = Router();

// All chat routes require authentication
router.use(auth);

// POST /api/chat — Send a question through the agent pipeline
router.post('/', chatRateLimiter, chatController.sendMessage);

// GET /api/chat/history — Get conversation history
router.get('/history', chatController.getHistory);

// GET /api/chat/:id — Get a single conversation
router.get('/:id', chatController.getConversation);

export default router;
