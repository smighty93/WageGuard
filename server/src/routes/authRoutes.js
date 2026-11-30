import { Router } from 'express';
import {
  changePin,
  getMe,
  login,
  register,
  updateProfile,
} from '../controllers/authController.js';
import { loginRateLimiter, requireAuth } from '../middleware/auth.js';

const router = Router();

router.post('/register', register);
router.post('/login', loginRateLimiter, login);
router.get('/me', requireAuth, getMe);
router.put('/profile', requireAuth, updateProfile);
router.put('/pin', requireAuth, changePin);

export default router;
