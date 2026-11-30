import Payment from '../models/Payment.js';
import WorkLog from '../models/WorkLog.js';
import {
  calculateLedgerSummary,
  calculateWageSummary,
  getTodayIsoDate,
  isValidIsoDate,
  validateWorkLogInput,
  validateWorkLogUpdateInput,
} from '../services/wageRules.js';

/**
 * Creates a new workday log. If an initial receivedAmount > 0 is provided,
 * an initial Payment record is automatically created to preserve payment history.
 */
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

    let initialPayment = null;
    if (value.receivedAmount > 0) {
      initialPayment = await Payment.create({
        user: req.user._id,
        workLog: log._id,
        amount: value.receivedAmount,
        paymentDate: req.body.paymentDate && isValidIsoDate(req.body.paymentDate)
          ? req.body.paymentDate
          : value.date,
        paymentMethod: req.body.paymentMethod || 'cash',
        description: req.body.paymentDescription || 'Initial payment recorded with workday',
      });
    }

    return res.status(201).json({ log, initialPayment });
  } catch (err) {
    return next(err);
  }
}

/**
 * Retrieves work logs with optional date range, contractor, status, and text search.
 */
export async function getLogs(req, res, next) {
  try {
    const { startDate, endDate, contractor, status, search, limit, page } = req.query;
    const filter = { user: req.user._id };

    if (startDate || endDate) {
      filter.date = {};
      if (startDate && isValidIsoDate(startDate)) {
        filter.date.$gte = startDate;
      }
      if (endDate && isValidIsoDate(endDate)) {
        filter.date.$lte = endDate;
      }
    }

    if (contractor && typeof contractor === 'string') {
      filter.contractorName = { $regex: contractor.trim(), $options: 'i' };
    }

    if (status && ['unpaid', 'partial', 'paid'].includes(status)) {
      filter.status = status;
    }

    if (search && typeof search === 'string') {
      const searchRegex = { $regex: search.trim(), $options: 'i' };
      filter.$or = [
        { contractorName: searchRegex },
        { site: searchRegex },
        { notes: searchRegex },
      ];
    }

    const query = WorkLog.find(filter).sort({ date: -1, createdAt: -1 });

    if (limit && Number(limit) > 0) {
      const pageNum = Math.max(1, Number(page) || 1);
      const pageSize = Number(limit);
      query.skip((pageNum - 1) * pageSize).limit(pageSize);
    }

    const logs = await query.exec();

    // Calculate summary across all matched logs for the user (or total ledger)
    const allUserLogs = await WorkLog.find({ user: req.user._id });
    const summary = calculateLedgerSummary(allUserLogs);
    const filteredSummary = calculateLedgerSummary(logs);

    return res.json({
      logs,
      summary,
      filteredSummary,
      total: logs.length,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * Retrieves a single workday log by ID, including its associated payment history.
 */
export async function getLogById(req, res, next) {
  try {
    const log = await WorkLog.findOne({ _id: req.params.id, user: req.user._id });
    if (!log) {
      return res.status(404).json({ message: 'Workday log not found' });
    }

    const payments = await Payment.find({
      workLog: log._id,
      user: req.user._id,
    }).sort({ paymentDate: -1, createdAt: -1 });

    return res.json({ log, payments });
  } catch (err) {
    return next(err);
  }
}

/**
 * Updates a workday log. Recalculates shortfall, overpaid, and status.
 */
export async function updateLog(req, res, next) {
  try {
    const { error, value } = validateWorkLogUpdateInput(req.body);
    if (error) {
      return res.status(400).json({ message: error });
    }

    const log = await WorkLog.findOne({ _id: req.params.id, user: req.user._id });
    if (!log) {
      return res.status(404).json({ message: 'Workday log not found' });
    }

    // Apply allowed updates
    if (value.date !== undefined) log.date = value.date;
    if (value.hours !== undefined) log.hours = value.hours;
    if (value.promisedAmount !== undefined) log.promisedAmount = value.promisedAmount;
    if (value.contractorName !== undefined) log.contractorName = value.contractorName;
    if (value.site !== undefined) log.site = value.site;
    if (value.notes !== undefined) log.notes = value.notes;

    // If payments exist for this log, sum up actual payments as source of truth
    const payments = await Payment.find({ workLog: log._id, user: req.user._id });
    if (payments.length > 0) {
      const totalPayments = payments.reduce((sum, p) => sum + p.amount, 0);
      log.receivedAmount = totalPayments;
    } else if (value.receivedAmount !== undefined) {
      log.receivedAmount = value.receivedAmount;
    }

    const calculated = calculateWageSummary(log.promisedAmount, log.receivedAmount);
    log.shortfall = calculated.shortfall;
    log.overpaid = calculated.overpaid;
    log.status = calculated.status;

    await log.save();

    return res.json({
      message: 'Workday log updated successfully',
      log,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * Deletes a workday log and all of its associated payment records.
 */
export async function deleteLog(req, res, next) {
  try {
    const log = await WorkLog.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!log) {
      return res.status(404).json({ message: 'Workday log not found' });
    }

    await Payment.deleteMany({ workLog: log._id, user: req.user._id });

    return res.json({ message: 'Workday log and associated payments deleted successfully' });
  } catch (err) {
    return next(err);
  }
}

/**
 * Adds a new payment to an existing workday.
 * Recalculates total received amount, shortfall, and payment status on the parent WorkLog.
 */
export async function addPayment(req, res, next) {
  try {
    const log = await WorkLog.findOne({ _id: req.params.id, user: req.user._id });
    if (!log) {
      return res.status(404).json({ message: 'Workday log not found' });
    }

    const rawAmount = Number(req.body.amount);
    if (!Number.isFinite(rawAmount) || rawAmount <= 0) {
      return res.status(400).json({ message: 'Payment amount must be greater than 0' });
    }
    const amount = Math.round(rawAmount);

    const paymentDate =
      req.body.paymentDate && isValidIsoDate(req.body.paymentDate)
        ? req.body.paymentDate
        : getTodayIsoDate();

    const allowedMethods = new Set(['cash', 'upi', 'bank_transfer', 'cheque', 'other']);
    const paymentMethod =
      req.body.paymentMethod && allowedMethods.has(req.body.paymentMethod)
        ? req.body.paymentMethod
        : 'cash';

    const description =
      typeof req.body.description === 'string' ? req.body.description.trim().slice(0, 200) : '';

    const payment = await Payment.create({
      user: req.user._id,
      workLog: log._id,
      amount,
      paymentDate,
      paymentMethod,
      description,
    });

    // Recompute total received from all payments for this workLog
    const allPayments = await Payment.find({ workLog: log._id, user: req.user._id });
    const totalReceived = allPayments.reduce((sum, p) => sum + p.amount, 0);

    const calculated = calculateWageSummary(log.promisedAmount, totalReceived);
    log.receivedAmount = totalReceived;
    log.shortfall = calculated.shortfall;
    log.overpaid = calculated.overpaid;
    log.status = calculated.status;
    await log.save();

    return res.status(201).json({
      message: 'Payment recorded successfully',
      payment,
      log,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * Deletes a payment and recalculates the WorkLog's totals.
 */
export async function deletePayment(req, res, next) {
  try {
    const { id, paymentId } = req.params;

    const log = await WorkLog.findOne({ _id: id, user: req.user._id });
    if (!log) {
      return res.status(404).json({ message: 'Workday log not found' });
    }

    const payment = await Payment.findOneAndDelete({
      _id: paymentId,
      workLog: log._id,
      user: req.user._id,
    });

    if (!payment) {
      return res.status(404).json({ message: 'Payment record not found' });
    }

    // Recompute totals
    const remainingPayments = await Payment.find({ workLog: log._id, user: req.user._id });
    const totalReceived = remainingPayments.reduce((sum, p) => sum + p.amount, 0);

    const calculated = calculateWageSummary(log.promisedAmount, totalReceived);
    log.receivedAmount = totalReceived;
    log.shortfall = calculated.shortfall;
    log.overpaid = calculated.overpaid;
    log.status = calculated.status;
    await log.save();

    return res.json({
      message: 'Payment deleted and workday recalculated',
      log,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * Retrieves all payments for the user across all workdays.
 */
export async function getUserPayments(req, res, next) {
  try {
    const payments = await Payment.find({ user: req.user._id })
      .populate('workLog', 'date contractorName site promisedAmount status')
      .sort({ paymentDate: -1, createdAt: -1 });

    const totalPaid = payments.reduce((sum, p) => sum + p.amount, 0);

    return res.json({ payments, totalPaid, count: payments.length });
  } catch (err) {
    return next(err);
  }
}
