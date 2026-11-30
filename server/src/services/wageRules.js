const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function isValidIsoDate(dateStr) {
  if (typeof dateStr !== 'string' || !DATE_RE.test(dateStr)) return false;
  const [year, month, day] = dateStr.split('-').map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  );
}

export function getTodayIsoDate() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseWholeRupees(value, fieldLabel) {
  if (value === undefined || value === null) {
    return { error: `${fieldLabel} is required` };
  }
  const num = Number(value);
  if (!Number.isFinite(num) || num < 0) {
    return { error: `${fieldLabel} must be a non-negative number` };
  }
  // Store rounded whole rupees or clean rounded monetary value
  return { value: Math.round(num) };
}

export function validateWorkLogInput(body = {}) {
  const date = body.date === undefined ? getTodayIsoDate() : String(body.date).trim();
  if (!isValidIsoDate(date)) {
    return { error: 'Date must be a valid YYYY-MM-DD date' };
  }

  const hours = Number(body.hours);
  if (!Number.isFinite(hours) || hours <= 0 || hours > 24) {
    return { error: 'Hours worked must be greater than 0 and at most 24' };
  }

  const promised = parseWholeRupees(body.promisedAmount, 'Promised amount');
  if (promised.error) return { error: promised.error };

  const received = parseWholeRupees(
    body.receivedAmount === undefined ? 0 : body.receivedAmount,
    'Received amount'
  );
  if (received.error) return { error: received.error };

  const contractorName =
    typeof body.contractorName === 'string' ? body.contractorName.trim().slice(0, 100) : '';
  const site = typeof body.site === 'string' ? body.site.trim().slice(0, 100) : '';
  const notes = typeof body.notes === 'string' ? body.notes.trim().slice(0, 500) : '';

  return {
    value: {
      date,
      hours: Math.round(hours * 100) / 100,
      promisedAmount: promised.value,
      receivedAmount: received.value,
      contractorName,
      site,
      notes,
    },
  };
}

export function validateWorkLogUpdateInput(body = {}) {
  const updates = {};

  if (body.date !== undefined) {
    const date = String(body.date).trim();
    if (!isValidIsoDate(date)) {
      return { error: 'Date must be a valid YYYY-MM-DD date' };
    }
    updates.date = date;
  }

  if (body.hours !== undefined) {
    const hours = Number(body.hours);
    if (!Number.isFinite(hours) || hours <= 0 || hours > 24) {
      return { error: 'Hours worked must be greater than 0 and at most 24' };
    }
    updates.hours = Math.round(hours * 100) / 100;
  }

  if (body.promisedAmount !== undefined) {
    const promised = parseWholeRupees(body.promisedAmount, 'Promised amount');
    if (promised.error) return { error: promised.error };
    updates.promisedAmount = promised.value;
  }

  if (body.receivedAmount !== undefined) {
    const received = parseWholeRupees(body.receivedAmount, 'Received amount');
    if (received.error) return { error: received.error };
    updates.receivedAmount = received.value;
  }

  if (body.contractorName !== undefined) {
    updates.contractorName =
      typeof body.contractorName === 'string' ? body.contractorName.trim().slice(0, 100) : '';
  }

  if (body.site !== undefined) {
    updates.site = typeof body.site === 'string' ? body.site.trim().slice(0, 100) : '';
  }

  if (body.notes !== undefined) {
    updates.notes = typeof body.notes === 'string' ? body.notes.trim().slice(0, 500) : '';
  }

  return { value: updates };
}

export function calculateWageSummary(promisedAmount, receivedAmount) {
  const promised = Math.max(0, Math.round(Number(promisedAmount) || 0));
  const received = Math.max(0, Math.round(Number(receivedAmount) || 0));
  const shortfall = Math.max(promised - received, 0);
  const overpaid = received > promised;

  let status = 'paid';
  if (received === 0) {
    status = 'unpaid';
  } else if (received < promised) {
    status = 'partial';
  }

  return { shortfall, overpaid, status };
}

export function calculateLedgerSummary(logs = []) {
  return logs.reduce(
    (acc, entry) => {
      acc.totalPromised += entry.promisedAmount || 0;
      acc.totalReceived += entry.receivedAmount || 0;
      acc.totalShortfall += entry.shortfall || 0;
      acc.totalHours += entry.hours || 0;
      acc.count += 1;

      if (entry.status === 'paid') {
        acc.paidCount += 1;
      } else if (entry.status === 'partial') {
        acc.partialCount += 1;
      } else {
        acc.unpaidCount += 1;
      }

      return acc;
    },
    {
      totalPromised: 0,
      totalReceived: 0,
      totalShortfall: 0,
      totalHours: 0,
      count: 0,
      paidCount: 0,
      partialCount: 0,
      unpaidCount: 0,
    }
  );
}
