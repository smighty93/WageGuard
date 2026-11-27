import { Router } from 'express';
import { createLog, getLogs } from '../controllers/logController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);

router.post('/', createLog);
router.get('/', getLogs);

export default router;
