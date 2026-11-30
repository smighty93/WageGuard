import assert from 'node:assert/strict';
import test from 'node:test';
import { compareWageRate } from '../src/services/benchmarkService.js';
import {
  analyzeWagePatterns,
  calculateContractorReliability,
} from '../src/services/insightService.js';

test('compareWageRate - above benchmark', () => {
  const benchmark = {
    _id: 'b1',
    state: 'Tamil Nadu',
    dailyWageRate: 512,
    hourlyWageRate: 64,
  };
  const result = compareWageRate(600, 8, benchmark);
  assert.equal(result.status, 'at_or_above_benchmark');
  assert.equal(result.workerComparison.differencePerDay, 88);
  assert.equal(result.workerComparison.percentageOfBenchmark, 117);
});

test('compareWageRate - below benchmark', () => {
  const benchmark = {
    _id: 'b2',
    state: 'Central Sphere',
    dailyWageRate: 783,
    hourlyWageRate: 97.88,
  };
  const result = compareWageRate(600, 8, benchmark);
  assert.equal(result.status, 'below_benchmark');
  assert.equal(result.workerComparison.differencePerDay, -183);
});

test('compareWageRate - handles missing benchmark gracefully', () => {
  const result = compareWageRate(500, 8, null);
  assert.equal(result.status, 'benchmark_unavailable');
  assert.equal(result.benchmarkFound, false);
});

test('analyzeWagePatterns - detects repeated unpaid workdays', () => {
  const logs = [
    { _id: '1', date: '2026-11-20', promisedAmount: 800, receivedAmount: 0, shortfall: 800, status: 'unpaid' },
    { _id: '2', date: '2026-11-21', promisedAmount: 800, receivedAmount: 0, shortfall: 800, status: 'unpaid' },
  ];
  const { insights } = analyzeWagePatterns(logs, []);
  const unpaidInsight = insights.find((i) => i.type === 'repeated_unpaid');
  assert.ok(unpaidInsight);
  assert.equal(unpaidInsight.supportingRecords.length, 2);
});

test('analyzeWagePatterns - detects frequent partial payments', () => {
  const logs = [
    { _id: '1', date: '2026-11-20', promisedAmount: 1000, receivedAmount: 400, shortfall: 600, status: 'partial' },
    { _id: '2', date: '2026-11-21', promisedAmount: 1000, receivedAmount: 500, shortfall: 500, status: 'partial' },
  ];
  const { insights } = analyzeWagePatterns(logs, []);
  const partialInsight = insights.find((i) => i.type === 'partial_payments');
  assert.ok(partialInsight);
  assert.equal(partialInsight.supportingRecords.length, 2);
});

test('analyzeWagePatterns - detects delayed payments', () => {
  const logs = [
    { _id: '1', date: '2026-11-10', promisedAmount: 800, receivedAmount: 800, shortfall: 0, status: 'paid' },
    { _id: '2', date: '2026-11-11', promisedAmount: 800, receivedAmount: 800, shortfall: 0, status: 'paid' },
  ];
  const payments = [
    { _id: 'p1', workLog: '1', paymentDate: '2026-11-18', amount: 800 }, // 8 days delay
    { _id: 'p2', workLog: '2', paymentDate: '2026-11-20', amount: 800 }, // 9 days delay
  ];
  const { insights } = analyzeWagePatterns(logs, payments);
  const delayInsight = insights.find((i) => i.type === 'delayed_payments');
  assert.ok(delayInsight);
  assert.equal(delayInsight.supportingRecords.length, 2);
});

test('calculateContractorReliability - groups and computes contractor performance', () => {
  const logs = [
    { _id: '1', date: '2026-11-10', hours: 8, promisedAmount: 1000, receivedAmount: 1000, shortfall: 0, status: 'paid', contractorName: 'Kumar', site: 'Site A' },
    { _id: '2', date: '2026-11-11', hours: 8, promisedAmount: 1000, receivedAmount: 500, shortfall: 500, status: 'partial', contractorName: 'Kumar', site: 'Site B' },
    { _id: '3', date: '2026-11-12', hours: 8, promisedAmount: 800, receivedAmount: 800, shortfall: 0, status: 'paid', contractorName: 'Murugan', site: 'Site C' },
  ];
  const results = calculateContractorReliability(logs, []);
  assert.equal(results.length, 2);
  const kumar = results.find((r) => r.contractorName === 'Kumar');
  assert.equal(kumar.workdays, 2);
  assert.equal(kumar.totalPromised, 2000);
  assert.equal(kumar.totalReceived, 1500);
  assert.equal(kumar.outstandingBalance, 500);
  assert.equal(kumar.paymentRate, 75);
  assert.equal(kumar.sitesWorked.length, 2);
});
