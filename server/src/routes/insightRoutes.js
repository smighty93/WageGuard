import { Router } from 'express';
import {
  getContractorInsights,
  getWagePatterns,
} from '../controllers/insightsController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);

router.get('/patterns', getWagePatterns);
router.get('/contractors', getContractorInsights);

export default router;
