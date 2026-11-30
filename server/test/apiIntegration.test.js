import assert from 'node:assert/strict';
import test from 'node:test';
import mongoose from 'mongoose';
import '../src/config/env.js';
import Payment from '../src/models/Payment.js';
import User from '../src/models/User.js';
import WageBenchmark from '../src/models/WageBenchmark.js';
import WorkLog from '../src/models/WorkLog.js';
import {
  findApplicableBenchmark,
  seedBenchmarksIfEmpty,
} from '../src/services/benchmarkService.js';
import {
  analyzeWagePatterns,
  calculateContractorReliability,
} from '../src/services/insightService.js';
import { calculateWageSummary } from '../src/services/wageRules.js';

test('Database & Full Workflow Integration Test', async (t) => {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/wageguard';
  await mongoose.connect(uri);

  // Clean up any test users
  const testPhone = '9998887776';
  const testPhone2 = '9998887775';
  await User.deleteMany({ phone: { $in: [testPhone, testPhone2] } });

  // 1. Create User
  const user1 = await User.create({
    phone: testPhone,
    pinHash: 'hashed_pin_sample',
    name: 'Ravi Kumar',
    state: 'Tamil Nadu',
    skillLevel: 'unskilled',
    preferredLanguage: 'ta',
  });
  assert.ok(user1._id);

  // Clean up any old logs for this test user
  await WorkLog.deleteMany({ user: user1._id });
  await Payment.deleteMany({ user: user1._id });

  // 2. Create User 2 for isolation testing
  const user2 = await User.create({
    phone: testPhone2,
    pinHash: 'hashed_pin_sample_2',
    name: 'Suresh',
    state: 'Delhi',
    skillLevel: 'skilled',
  });

  // 3. Create WorkLog for User 1
  const logCalc = calculateWageSummary(1000, 400);
  const log1 = await WorkLog.create({
    user: user1._id,
    date: '2026-11-20',
    hours: 8,
    promisedAmount: 1000,
    receivedAmount: 400,
    shortfall: logCalc.shortfall,
    status: logCalc.status,
    contractorName: 'Balaji Builders',
    site: 'Tambaram Site',
  });
  assert.equal(log1.shortfall, 600);
  assert.equal(log1.status, 'partial');

  // Initial Payment recorded for User 1
  const initialPayment = await Payment.create({
    user: user1._id,
    workLog: log1._id,
    amount: 400,
    paymentDate: '2026-11-20',
    paymentMethod: 'cash',
    description: 'Advance on shift end',
  });
  assert.ok(initialPayment._id);

  // 4. Add Second Payment to log1
  const secondPayment = await Payment.create({
    user: user1._id,
    workLog: log1._id,
    amount: 600,
    paymentDate: '2026-11-23',
    paymentMethod: 'upi',
    description: 'Final balance payment',
  });
  assert.ok(secondPayment._id);

  // Recalculate WorkLog
  const payments = await Payment.find({ workLog: log1._id, user: user1._id });
  const totalReceived = payments.reduce((sum, p) => sum + p.amount, 0);
  const updatedCalc = calculateWageSummary(log1.promisedAmount, totalReceived);
  log1.receivedAmount = totalReceived;
  log1.shortfall = updatedCalc.shortfall;
  log1.status = updatedCalc.status;
  await log1.save();

  assert.equal(log1.receivedAmount, 1000);
  assert.equal(log1.shortfall, 0);
  assert.equal(log1.status, 'paid');

  // 5. Test User Data Isolation: User 2 must see 0 logs and 0 payments of User 1
  const user2Logs = await WorkLog.find({ user: user2._id });
  const user2Payments = await Payment.find({ user: user2._id });
  assert.equal(user2Logs.length, 0);
  assert.equal(user2Payments.length, 0);

  // 6. Test Seed & Benchmark retrieval
  await seedBenchmarksIfEmpty();
  const benchmark = await findApplicableBenchmark({
    state: user1.state,
    skillLevel: user1.skillLevel,
  });
  assert.ok(benchmark);
  assert.equal(benchmark.state, 'Tamil Nadu');

  // 7. Test Contractor Reliability Calculation
  const contractorInsights = calculateContractorReliability([log1], payments);
  assert.equal(contractorInsights.length, 1);
  assert.equal(contractorInsights[0].contractorName, 'Balaji Builders');
  assert.equal(contractorInsights[0].totalPromised, 1000);
  assert.equal(contractorInsights[0].totalReceived, 1000);
  assert.equal(contractorInsights[0].outstandingBalance, 0);

  // 8. Test Cascade cleanup
  await Payment.deleteMany({ workLog: log1._id, user: user1._id });
  await WorkLog.findByIdAndDelete(log1._id);
  const remainingPayments = await Payment.find({ workLog: log1._id });
  assert.equal(remainingPayments.length, 0);

  // Cleanup test users
  await User.deleteMany({ _id: { $in: [user1._id, user2._id] } });
  await mongoose.disconnect();
});
