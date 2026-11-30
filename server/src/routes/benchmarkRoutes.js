import { Router } from 'express';
import {
  compareWorkerWage,
  getBenchmarks,
  testWageComparison,
} from '../controllers/benchmarkController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);

router.get('/', getBenchmarks);
router.get('/compare', compareWorkerWage);
router.post('/calculate', testWageComparison);

export default router;
