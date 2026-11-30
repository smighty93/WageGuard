import assert from 'node:assert/strict';
import test from 'node:test';
import {
  calculateLedgerSummary,
  calculateWageSummary,
  isValidIsoDate,
  parseWholeRupees,
  validateWorkLogInput,
  validateWorkLogUpdateInput,
} from '../src/services/wageRules.js';

test('Wage Summary - fully paid', () => {
  const result = calculateWageSummary(1000, 1000);
  assert.equal(result.shortfall, 0);
  assert.equal(result.overpaid, false);
  assert.equal(result.status, 'paid');
});

test('Wage Summary - partial payment', () => {
  const result = calculateWageSummary(1000, 400);
  assert.equal(result.shortfall, 600);
  assert.equal(result.overpaid, false);
  assert.equal(result.status, 'partial');
});

test('Wage Summary - unpaid', () => {
  const result = calculateWageSummary(1000, 0);
  assert.equal(result.shortfall, 1000);
  assert.equal(result.overpaid, false);
  assert.equal(result.status, 'unpaid');
});

test('Wage Summary - overpaid', () => {
  const result = calculateWageSummary(800, 1000);
  assert.equal(result.shortfall, 0);
  assert.equal(result.overpaid, true);
  assert.equal(result.status, 'paid');
});

test('Shortfall calculation formula: Shortfall = max(Promised - Received, 0)', () => {
  assert.equal(calculateWageSummary(1200, 500).shortfall, 700);
  assert.equal(calculateWageSummary(600, 600).shortfall, 0);
  assert.equal(calculateWageSummary(500, 800).shortfall, 0);
});

test('isValidIsoDate validation', () => {
  assert.equal(isValidIsoDate('2026-11-29'), true);
  assert.equal(isValidIsoDate('2026-02-30'), false); // Invalid day in Feb
  assert.equal(isValidIsoDate('2026-13-01'), false); // Invalid month
  assert.equal(isValidIsoDate('invalid-date'), false);
});

test('parseWholeRupees validates non-negative integer rupees', () => {
  assert.equal(parseWholeRupees(500, 'Test').value, 500);
  assert.equal(parseWholeRupees('750', 'Test').value, 750);
  assert.equal(parseWholeRupees(-10, 'Test').error !== undefined, true);
});

test('validateWorkLogInput with valid payload', () => {
  const result = validateWorkLogInput({
    date: '2026-11-28',
    hours: 8,
    promisedAmount: 850,
    receivedAmount: 500,
    contractorName: '  Kumar Masons  ',
    site: 'Anna Nagar Phase 2',
    notes: 'Ground floor plastering',
  });
  assert.equal(result.error, undefined);
  assert.equal(result.value.contractorName, 'Kumar Masons');
  assert.equal(result.value.hours, 8);
  assert.equal(result.value.promisedAmount, 850);
  assert.equal(result.value.receivedAmount, 500);
  assert.equal(result.value.notes, 'Ground floor plastering');
});

test('validateWorkLogInput rejects invalid hours', () => {
  assert.equal(validateWorkLogInput({ hours: 0 }).error !== undefined, true);
  assert.equal(validateWorkLogInput({ hours: 25 }).error !== undefined, true);
  assert.equal(validateWorkLogInput({ hours: -2 }).error !== undefined, true);
});

test('calculateLedgerSummary aggregates properly', () => {
  const logs = [
    { promisedAmount: 1000, receivedAmount: 1000, shortfall: 0, hours: 8, status: 'paid' },
    { promisedAmount: 800, receivedAmount: 300, shortfall: 500, hours: 7, status: 'partial' },
    { promisedAmount: 600, receivedAmount: 0, shortfall: 600, hours: 6, status: 'unpaid' },
  ];
  const summary = calculateLedgerSummary(logs);
  assert.equal(summary.count, 3);
  assert.equal(summary.totalPromised, 2400);
  assert.equal(summary.totalReceived, 1300);
  assert.equal(summary.totalShortfall, 1100);
  assert.equal(summary.totalHours, 21);
  assert.equal(summary.paidCount, 1);
  assert.equal(summary.partialCount, 1);
  assert.equal(summary.unpaidCount, 1);
});
