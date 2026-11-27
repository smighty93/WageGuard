const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function isValidIsoDate(dateStr) {
  if (typeof dateStr !== 'string' || !DATE_RE.test(dateStr)) return false;
  const [year, month, day] = dateStr.split('-').map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  );
}

function getTodayIsoDate() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseWholeRupees(value, fieldLabel) {
  if (typeof value !== 'number' || !Number.isInteger(value) || value < 0) {
    return { error: `${fieldLabel} must be a non-negative whole number in rupees` };
  }
  return { value };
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

  const received = parseWholeRupees(body.receivedAmount, 'Received amount');
  if (received.error) return { error: received.error };

  const contractorName =
    typeof body.contractorName === 'string' ? body.contractorName.trim().slice(0, 100) : '';
  const site = typeof body.site === 'string' ? body.site.trim().slice(0, 100) : '';

  return {
    value: {
      date,
      hours: Math.round(hours * 100) / 100,
      promisedAmount: promised.value,
      receivedAmount: received.value,
      contractorName,
      site,
    },
  };
}

export function calculateWageSummary(promisedAmount, receivedAmount) {
  const shortfall = Math.max(promisedAmount - receivedAmount, 0);
  const overpaid = receivedAmount > promisedAmount;

  let status = 'paid';
  if (receivedAmount === 0) {
    status = 'unpaid';
  } else if (receivedAmount < promisedAmount) {
    status = 'partial';
  }

  return { shortfall, overpaid, status };
}
