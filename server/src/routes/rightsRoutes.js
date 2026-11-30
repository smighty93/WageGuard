import { Router } from 'express';
import { getLabourRights } from '../controllers/rightsController.js';

const router = Router();

// Informational public endpoint (no auth strictly required, but accessible by all users)
router.get('/', getLabourRights);

export default router;
