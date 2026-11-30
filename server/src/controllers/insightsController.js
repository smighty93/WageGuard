import Payment from '../models/Payment.js';
import WorkLog from '../models/WorkLog.js';
import {
  analyzeWagePatterns,
  calculateContractorReliability,
} from '../services/insightService.js';

/**
 * Retrieves rule-based explainable wage pattern insights for the authenticated worker.
 */
export async function getWagePatterns(req, res, next) {
  try {
    const logs = await WorkLog.find({ user: req.user._id }).sort({ date: 1 });
    const payments = await Payment.find({ user: req.user._id }).sort({ paymentDate: 1 });

    const analysis = analyzeWagePatterns(logs, payments);

    return res.json(analysis);
  } catch (err) {
    return next(err);
  }
}

/**
 * Retrieves private contractor reliability insights derived solely from the worker's records.
 */
export async function getContractorInsights(req, res, next) {
  try {
    const logs = await WorkLog.find({ user: req.user._id }).sort({ date: -1 });
    const payments = await Payment.find({ user: req.user._id });

    const contractors = calculateContractorReliability(logs, payments);

    return res.json({
      contractors,
      totalContractors: contractors.length,
      disclaimer:
        'These insights are strictly private to your account, derived exclusively from your recorded workdays and payment entries. WageGuard does not publish or share contractor ratings.',
    });
  } catch (err) {
    return next(err);
  }
}
