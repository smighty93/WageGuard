import WageBenchmark from '../models/WageBenchmark.js';
import WorkLog from '../models/WorkLog.js';
import {
  compareWageRate,
  findApplicableBenchmark,
  seedBenchmarksIfEmpty,
} from '../services/benchmarkService.js';

/**
 * Retrieves all verified official benchmarks with optional state filter.
 */
export async function getBenchmarks(req, res, next) {
  try {
    await seedBenchmarksIfEmpty();
    const { state, skillLevel } = req.query;
    const filter = {};

    if (state && typeof state === 'string') {
      filter.state = { $regex: state.trim(), $options: 'i' };
    }
    if (skillLevel && typeof skillLevel === 'string') {
      filter.skillLevel = skillLevel;
    }

    const benchmarks = await WageBenchmark.find(filter).sort({ state: 1, dailyWageRate: 1 });
    return res.json({ benchmarks, count: benchmarks.length });
  } catch (err) {
    return next(err);
  }
}

/**
 * Compares the worker's average recent wages (or a specific work log)
 * against the official benchmark applicable to their state and skill level.
 */
export async function compareWorkerWage(req, res, next) {
  try {
    await seedBenchmarksIfEmpty();
    const user = req.user;
    const { logId, state, skillLevel } = req.query;

    const targetState = state || user.state || 'Central Sphere';
    const targetSkill = skillLevel || user.skillLevel || 'unskilled';

    const benchmark = await findApplicableBenchmark({
      state: targetState,
      skillLevel: targetSkill,
    });

    if (logId) {
      const log = await WorkLog.findOne({ _id: logId, user: user._id });
      if (!log) {
        return res.status(404).json({ message: 'Workday log not found' });
      }
      const comparison = compareWageRate(log.promisedAmount, log.hours, benchmark);
      return res.json({ comparison, log });
    }

    // Default: compare based on user's recent logs
    const recentLogs = await WorkLog.find({ user: user._id }).sort({ date: -1 }).limit(10);
    if (recentLogs.length === 0) {
      return res.json({
        hasRecords: false,
        message: 'No work logs recorded yet. Log a workday to compare your earnings against official benchmarks.',
        benchmark: benchmark || null,
      });
    }

    const totalHours = recentLogs.reduce((sum, l) => sum + l.hours, 0);
    const totalPromised = recentLogs.reduce((sum, l) => sum + l.promisedAmount, 0);
    const avgPromisedPerDay = Math.round(totalPromised / recentLogs.length);
    const avgHoursPerDay = Math.round((totalHours / recentLogs.length) * 10) / 10;

    const comparison = compareWageRate(avgPromisedPerDay, avgHoursPerDay, benchmark);

    return res.json({
      hasRecords: true,
      recentLogsCount: recentLogs.length,
      averageWagePerDay: avgPromisedPerDay,
      averageHoursPerDay: avgHoursPerDay,
      comparison,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * Quick interactive wage comparison calculator for any custom values.
 */
export async function testWageComparison(req, res, next) {
  try {
    await seedBenchmarksIfEmpty();
    const { promisedAmount, hours, state, skillLevel } = req.body ?? {};

    const rawPromised = Number(promisedAmount);
    if (!Number.isFinite(rawPromised) || rawPromised <= 0) {
      return res.status(400).json({ message: 'Promised amount must be a positive number' });
    }

    const rawHours = Number(hours) || 8;
    if (rawHours <= 0 || rawHours > 24) {
      return res.status(400).json({ message: 'Hours must be between 0.1 and 24' });
    }

    const benchmark = await findApplicableBenchmark({
      state: state || req.user?.state,
      skillLevel: skillLevel || req.user?.skillLevel,
    });

    const comparison = compareWageRate(rawPromised, rawHours, benchmark);
    return res.json({ comparison });
  } catch (err) {
    return next(err);
  }
}
