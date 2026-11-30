/**
 * Explainable Wage Pattern Detection & Contractor Reliability Engine
 * Strictly rule-based, transparent, and private to the worker.
 */

function dateDiffInDays(dateStr1, dateStr2) {
  const d1 = new Date(dateStr1);
  const d2 = new Date(dateStr2);
  const diffTime = d2.getTime() - d1.getTime();
  return Math.round(diffTime / (1000 * 60 * 60 * 24));
}

/**
 * Detects patterns and trends across the worker's recorded logs and payments.
 */
export function analyzeWagePatterns(logs = [], payments = []) {
  const insights = [];

  if (logs.length === 0) {
    return {
      insights,
      monthlyTrends: [],
      summary: { totalLogs: 0, totalPromised: 0, totalReceived: 0, totalShortfall: 0 },
    };
  }

  // Basic totals
  const totalLogs = logs.length;
  const unpaidLogs = logs.filter((l) => l.status === 'unpaid');
  const partialLogs = logs.filter((l) => l.status === 'partial');
  const paidLogs = logs.filter((l) => l.status === 'paid');
  const shortfallLogs = logs.filter((l) => l.shortfall > 0);

  const totalPromised = logs.reduce((sum, l) => sum + l.promisedAmount, 0);
  const totalReceived = logs.reduce((sum, l) => sum + l.receivedAmount, 0);
  const totalShortfall = logs.reduce((sum, l) => sum + l.shortfall, 0);

  // Pattern 1: Repeated Unpaid Workdays
  if (unpaidLogs.length >= 2) {
    insights.push({
      id: 'pattern-unpaid-streak',
      type: 'repeated_unpaid',
      severity: unpaidLogs.length >= 4 ? 'alert' : 'warning',
      title: 'Repeated Unpaid Workdays Detected',
      message: `You have ${unpaidLogs.length} workdays recorded with zero payment received so far, totaling ₹${unpaidLogs.reduce((s, l) => s + l.promisedAmount, 0)} in pending wages.`,
      supportingRecords: unpaidLogs.map((l) => ({
        id: l._id,
        date: l.date,
        contractor: l.contractorName || 'Not specified',
        amount: l.promisedAmount,
        status: l.status,
      })),
      recommendation:
        'Follow up with the respective contractors for payment. Maintain records of dates, hours, and worksite locations as proof of work done.',
    });
  }

  // Pattern 2: Frequent Partial Payments
  if (partialLogs.length >= 2) {
    const partialShortfall = partialLogs.reduce((s, l) => s + l.shortfall, 0);
    insights.push({
      id: 'pattern-frequent-partial',
      type: 'partial_payments',
      severity: 'warning',
      title: 'Frequent Partial Payments Pattern',
      message: `${partialLogs.length} workdays were only partially paid upon completion, leaving an outstanding balance of ₹${partialShortfall}.`,
      supportingRecords: partialLogs.map((l) => ({
        id: l._id,
        date: l.date,
        contractor: l.contractorName || 'Not specified',
        promised: l.promisedAmount,
        received: l.receivedAmount,
        balance: l.shortfall,
      })),
      recommendation:
        'When receiving partial cash or UPI payments, record each installment immediately to keep a clear ledger of balances due.',
    });
  }

  // Pattern 3: Recurring Wage Shortfalls
  const shortfallRate = Math.round((shortfallLogs.length / totalLogs) * 100);
  if (totalLogs >= 3 && shortfallRate >= 30) {
    insights.push({
      id: 'pattern-recurring-shortfall',
      type: 'recurring_shortfall',
      severity: shortfallRate >= 50 ? 'alert' : 'warning',
      title: 'Recurring Wage Shortfall Rate',
      message: `${shortfallRate}% of your logged workdays (${shortfallLogs.length} of ${totalLogs} days) have an outstanding wage shortfall. Total unpaid balance is ₹${totalShortfall}.`,
      supportingRecords: shortfallLogs.slice(0, 5).map((l) => ({
        id: l._id,
        date: l.date,
        contractor: l.contractorName || 'Not specified',
        shortfall: l.shortfall,
      })),
      recommendation:
        'Consider requesting daily end-of-shift wage settlements or written confirmations before taking on new shifts with contractors carrying overdue balances.',
    });
  }

  // Pattern 4: Payment Delays (Work Date vs Payment Date)
  const delayedPayments = [];
  const logMap = new Map(logs.map((l) => [String(l._id), l]));

  for (const payment of payments) {
    const parentLog = logMap.get(String(payment.workLog?._id || payment.workLog));
    if (parentLog && parentLog.date && payment.paymentDate) {
      const delayDays = dateDiffInDays(parentLog.date, payment.paymentDate);
      if (delayDays >= 3) {
        delayedPayments.push({
          paymentId: payment._id,
          workDate: parentLog.date,
          paymentDate: payment.paymentDate,
          delayDays,
          amount: payment.amount,
          contractor: parentLog.contractorName || 'Not specified',
        });
      }
    }
  }

  if (delayedPayments.length >= 2) {
    const avgDelay = Math.round(
      delayedPayments.reduce((s, p) => s + p.delayDays, 0) / delayedPayments.length
    );
    insights.push({
      id: 'pattern-payment-delays',
      type: 'delayed_payments',
      severity: 'info',
      title: 'Recorded Payment Delays',
      message: `${delayedPayments.length} payments were received with an average delay of ${avgDelay} days after the work date.`,
      supportingRecords: delayedPayments.slice(0, 5),
      recommendation:
        'Under Indian labour provisions, wages for daily workers are due upon completion of the shift or weekly cycle. Tracking payment dates helps establish timeline evidence.',
    });
  }

  // Pattern 5: Positive Reliability / Full Payment Milestone
  if (paidLogs.length >= 3 && shortfallLogs.length === 0) {
    insights.push({
      id: 'pattern-full-clearance',
      type: 'healthy_ledger',
      severity: 'info',
      title: 'Consistent Full Payment Record',
      message: `All ${paidLogs.length} of your logged workdays have been paid in full (₹${totalReceived} received). No active shortfalls recorded.`,
      supportingRecords: paidLogs.slice(0, 5).map((l) => ({
        id: l._id,
        date: l.date,
        contractor: l.contractorName || 'Not specified',
        amount: l.receivedAmount,
      })),
      recommendation: 'Keep maintaining your daily log habit for ongoing wage transparency.',
    });
  }

  // Monthly trends calculation
  const monthlyBuckets = {};
  for (const log of logs) {
    const ym = log.date.slice(0, 7); // 'YYYY-MM'
    if (!monthlyBuckets[ym]) {
      monthlyBuckets[ym] = {
        month: ym,
        workdays: 0,
        hours: 0,
        promised: 0,
        received: 0,
        shortfall: 0,
      };
    }
    monthlyBuckets[ym].workdays += 1;
    monthlyBuckets[ym].hours += log.hours || 0;
    monthlyBuckets[ym].promised += log.promisedAmount || 0;
    monthlyBuckets[ym].received += log.receivedAmount || 0;
    monthlyBuckets[ym].shortfall += log.shortfall || 0;
  }

  const monthlyTrends = Object.values(monthlyBuckets)
    .sort((a, b) => a.month.localeCompare(b.month))
    .map((item, index, arr) => {
      let momGrowth = 0;
      if (index > 0 && arr[index - 1].received > 0) {
        momGrowth = Math.round(
          ((item.received - arr[index - 1].received) / arr[index - 1].received) * 100
        );
      }
      return {
        ...item,
        momGrowth,
      };
    });

  return {
    insights,
    monthlyTrends,
    summary: {
      totalLogs,
      paidCount: paidLogs.length,
      partialCount: partialLogs.length,
      unpaidCount: unpaidLogs.length,
      totalPromised,
      totalReceived,
      totalShortfall,
      collectionRate: totalPromised > 0 ? Math.round((totalReceived / totalPromised) * 100) : 0,
    },
  };
}

/**
 * Calculates private contractor reliability insights strictly from the worker's own records.
 * Private to the worker; no public allegations or blacklist.
 */
export function calculateContractorReliability(logs = [], payments = []) {
  const contractorMap = new Map();

  for (const log of logs) {
    const name = (log.contractorName || '').trim() || 'Unassigned / Direct';
    if (!contractorMap.has(name)) {
      contractorMap.set(name, {
        contractorName: name,
        workdays: 0,
        totalHours: 0,
        totalPromised: 0,
        totalReceived: 0,
        totalShortfall: 0,
        paidWorkdays: 0,
        partialWorkdays: 0,
        unpaidWorkdays: 0,
        sites: new Set(),
        logs: [],
      });
    }

    const c = contractorMap.get(name);
    c.workdays += 1;
    c.totalHours += log.hours || 0;
    c.totalPromised += log.promisedAmount || 0;
    c.totalReceived += log.receivedAmount || 0;
    c.totalShortfall += log.shortfall || 0;

    if (log.status === 'paid') c.paidWorkdays += 1;
    else if (log.status === 'partial') c.partialWorkdays += 1;
    else c.unpaidWorkdays += 1;

    if (log.site) c.sites.add(log.site);
    c.logs.push(log);
  }

  // Calculate delays per contractor from associated payments
  const paymentDelayMap = new Map();
  const logToContractor = new Map(
    logs.map((l) => [String(l._id), (l.contractorName || '').trim() || 'Unassigned / Direct'])
  );
  const logMap = new Map(logs.map((l) => [String(l._id), l]));

  for (const p of payments) {
    const parentId = String(p.workLog?._id || p.workLog);
    const contractor = logToContractor.get(parentId);
    const parentLog = logMap.get(parentId);
    if (contractor && parentLog?.date && p.paymentDate) {
      const delay = dateDiffInDays(parentLog.date, p.paymentDate);
      if (!paymentDelayMap.has(contractor)) {
        paymentDelayMap.set(contractor, []);
      }
      paymentDelayMap.get(contractor).push(delay);
    }
  }

  const results = [];
  for (const [name, data] of contractorMap.entries()) {
    const delays = paymentDelayMap.get(name) || [];
    const avgDelayDays =
      delays.length > 0 ? Math.round(delays.reduce((s, d) => s + d, 0) / delays.length) : 0;

    const paymentRate =
      data.totalPromised > 0 ? Math.round((data.totalReceived / data.totalPromised) * 100) : 0;

    let reliabilityLabel = 'Consistent Pay';
    let reliabilityBadge = 'good';

    if (data.totalShortfall > 0 && paymentRate < 60) {
      reliabilityLabel = 'Frequent Shortfall';
      reliabilityBadge = 'critical';
    } else if (data.totalShortfall > 0 || avgDelayDays > 4) {
      reliabilityLabel = 'Delayed / Partial';
      reliabilityBadge = 'warning';
    } else if (data.workdays < 2) {
      reliabilityLabel = 'New Contractor';
      reliabilityBadge = 'neutral';
    }

    results.push({
      contractorName: name,
      workdays: data.workdays,
      totalHours: Math.round(data.totalHours * 10) / 10,
      totalPromised: data.totalPromised,
      totalReceived: data.totalReceived,
      outstandingBalance: data.totalShortfall,
      paymentRate,
      paidWorkdays: data.paidWorkdays,
      partialWorkdays: data.partialWorkdays,
      unpaidWorkdays: data.unpaidWorkdays,
      sitesWorked: Array.from(data.sites),
      averagePaymentDelayDays: avgDelayDays,
      reliabilityLabel,
      reliabilityBadge,
      explanation: `Based on your ${data.workdays} recorded workdays with ${name}: ₹${data.totalPromised} promised, ₹${data.totalReceived} received (${paymentRate}%). Current outstanding balance: ₹${data.totalShortfall}.`,
      recentWorkdays: data.logs.slice(0, 3).map((l) => ({
        id: l._id,
        date: l.date,
        promisedAmount: l.promisedAmount,
        receivedAmount: l.receivedAmount,
        shortfall: l.shortfall,
        status: l.status,
      })),
    });
  }

  // Sort by outstanding balance descending, then workdays descending
  results.sort((a, b) => b.outstandingBalance - a.outstandingBalance || b.workdays - a.workdays);

  return results;
}
