import { Router } from 'express';
import {
  addPayment,
  createLog,
  deleteLog,
  deletePayment,
  getLogById,
  getLogs,
  getUserPayments,
  updateLog,
} from '../controllers/logController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);

router.get('/payments/all', getUserPayments);
router.post('/', createLog);
router.get('/', getLogs);
router.get('/:id', getLogById);
router.put('/:id', updateLog);
router.delete('/:id', deleteLog);
router.post('/:id/payments', addPayment);
router.delete('/:id/payments/:paymentId', deletePayment);

export default router;
