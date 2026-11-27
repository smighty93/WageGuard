import WorkLog from '../models/WorkLog.js';
import { calculateWageSummary, validateWorkLogInput } from '../services/wageRules.js';

export async function createLog(req, res, next) {
  try {
    const { error, value } = validateWorkLogInput(req.body);
    if (error) {
      return res.status(400).json({ message: error });
    }

    const calculated = calculateWageSummary(value.promisedAmount, value.receivedAmount);
    const log = await WorkLog.create({
      user: req.user._id,
      ...value,
      ...calculated,
    });

    return res.status(201).json({ log });
  } catch (err) {
    if (err?.code === 11000) {
      return res.status(409).json({ message: 'A work log already exists for this date' });
    }
    return next(err);
  }
}

export async function getLogs(req, res, next) {
  try {
    const logs = await WorkLog.find({ user: req.user._id }).sort({ date: -1, createdAt: -1 });

    const summary = logs.reduce(
      (acc, entry) => {
        acc.totalPromised += entry.promisedAmount;
        acc.totalReceived += entry.receivedAmount;
        acc.totalShortfall += entry.shortfall;
        acc.count += 1;
        return acc;
      },
      { totalPromised: 0, totalReceived: 0, totalShortfall: 0, count: 0 }
    );

    return res.json({ logs, summary });
  } catch (err) {
    return next(err);
  }
}
