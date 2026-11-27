import { Router } from 'express';
import { getMe, login, register } from '../controllers/authController.js';
import { loginRateLimiter, requireAuth } from '../middleware/auth.js';

const router = Router();

router.post('/register', register);
router.post('/login', loginRateLimiter, login);
router.get('/me', requireAuth, getMe);

export default router;
