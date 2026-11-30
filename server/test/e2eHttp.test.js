import assert from 'node:assert/strict';
import http from 'node:http';
import test from 'node:test';
import mongoose from 'mongoose';
import '../src/config/env.js';
import express from 'express';
import cors from 'cors';
import authRoutes from '../src/routes/authRoutes.js';
import healthRoutes from '../src/routes/healthRoutes.js';
import logRoutes from '../src/routes/logRoutes.js';
import benchmarkRoutes from '../src/routes/benchmarkRoutes.js';
import insightRoutes from '../src/routes/insightRoutes.js';
import rightsRoutes from '../src/routes/rightsRoutes.js';
import { seedBenchmarksIfEmpty } from '../src/services/benchmarkService.js';
import User from '../src/models/User.js';
import WorkLog from '../src/models/WorkLog.js';
import Payment from '../src/models/Payment.js';

test('End-to-End HTTP API Workflow Test', async () => {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/wageguard';
  await mongoose.connect(uri);
  await seedBenchmarksIfEmpty();

  const app = express();
  app.use(cors());
  app.use(express.json());

  app.use('/api/health', healthRoutes);
  app.use('/api/rights', rightsRoutes);
  app.use('/api/auth', authRoutes);
  app.use('/api/logs', logRoutes);
  app.use('/api/benchmarks', benchmarkRoutes);
  app.use('/api/insights', insightRoutes);

  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, resolve));
  const port = server.address().port;
  const baseUrl = `http://127.0.0.1:${port}`;

  const testPhone = '9876501234';
  await User.deleteMany({ phone: testPhone });

  // 1. Health check
  const healthRes = await fetch(`${baseUrl}/api/health`);
  assert.equal(healthRes.status, 200);
  const healthData = await healthRes.json();
  assert.equal(healthData.status, 'ok');

  // 2. Labour Rights public endpoint
  const rightsRes = await fetch(`${baseUrl}/api/rights`);
  assert.equal(rightsRes.status, 200);
  const rightsData = await rightsRes.json();
  assert.ok(rightsData.rights.length > 0);
  assert.ok(rightsData.officialHelpline.includes('14434'));

  // 3. User Registration
  const regRes = await fetch(`${baseUrl}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      phone: testPhone,
      pin: '4321',
      name: 'Murugan Tradesman',
      state: 'Tamil Nadu',
      skillLevel: 'skilled',
      preferredLanguage: 'ta',
    }),
  });
  assert.equal(regRes.status, 201);
  const regData = await regRes.json();
  assert.ok(regData.token);
  assert.equal(regData.user.name, 'Murugan Tradesman');
  assert.equal(regData.user.skillLevel, 'skilled');
  const token = regData.token;
  const authHeaders = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };

  // 4. Invalid Login test
  const badLogin = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ phone: testPhone, pin: '0000' }),
  });
  assert.equal(badLogin.status, 401);

  // 5. Valid Login test
  const goodLogin = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ phone: testPhone, pin: '4321' }),
  });
  assert.equal(goodLogin.status, 200);

  // 6. Profile update
  const profUpdate = await fetch(`${baseUrl}/api/auth/profile`, {
    method: 'PUT',
    headers: authHeaders,
    body: JSON.stringify({ state: 'Tamil Nadu', skillLevel: 'skilled' }),
  });
  assert.equal(profUpdate.status, 200);

  // 7. Create Workday 1: Promised ₹1,000, Received ₹400
  const logRes1 = await fetch(`${baseUrl}/api/logs`, {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify({
      date: '2026-11-25',
      hours: 8,
      promisedAmount: 1000,
      receivedAmount: 400,
      paymentMethod: 'cash',
      paymentDescription: 'Site advance at day end',
      contractorName: 'Sekar Infra',
      site: 'Tambaram Bridge',
      notes: 'Steel fixing',
    }),
  });
  assert.equal(logRes1.status, 201);
  const logData1 = await logRes1.json();
  assert.equal(logData1.log.promisedAmount, 1000);
  assert.equal(logData1.log.receivedAmount, 400);
  assert.equal(logData1.log.shortfall, 600);
  assert.equal(logData1.log.status, 'partial');
  assert.ok(logData1.initialPayment);
  const logId1 = logData1.log._id;

  // 8. Add Second Payment to Workday 1: ₹600
  const payRes2 = await fetch(`${baseUrl}/api/logs/${logId1}/payments`, {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify({
      amount: 600,
      paymentDate: '2026-11-27',
      paymentMethod: 'upi',
      description: 'GPay balance clearance',
    }),
  });
  assert.equal(payRes2.status, 201);
  const payData2 = await payRes2.json();
  assert.equal(payData2.log.receivedAmount, 1000);
  assert.equal(payData2.log.shortfall, 0);
  assert.equal(payData2.log.status, 'paid');

  // 9. Create Workday 2: Promised ₹1,000, Unpaid (₹0 received)
  const logRes2 = await fetch(`${baseUrl}/api/logs`, {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify({
      date: '2026-11-28',
      hours: 8,
      promisedAmount: 1000,
      receivedAmount: 0,
      contractorName: 'Sekar Infra',
      site: 'Tambaram Bridge',
    }),
  });
  assert.equal(logRes2.status, 201);
  const logData2 = await logRes2.json();
  assert.equal(logData2.log.status, 'unpaid');
  assert.equal(logData2.log.shortfall, 1000);

  // 10. Fetch Single Workday with Payments
  const detailRes = await fetch(`${baseUrl}/api/logs/${logId1}`, {
    headers: authHeaders,
  });
  assert.equal(detailRes.status, 200);
  const detailData = await detailRes.json();
  assert.equal(detailData.payments.length, 2);

  // 11. Fetch All Logs & Summary
  const listRes = await fetch(`${baseUrl}/api/logs`, { headers: authHeaders });
  assert.equal(listRes.status, 200);
  const listData = await listRes.json();
  assert.equal(listData.logs.length, 2);
  assert.equal(listData.summary.totalPromised, 2000);
  assert.equal(listData.summary.totalReceived, 1000);
  assert.equal(listData.summary.totalShortfall, 1000);

  // 12. Benchmark Wage Comparison
  const compRes = await fetch(`${baseUrl}/api/benchmarks/compare`, {
    headers: authHeaders,
  });
  assert.equal(compRes.status, 200);
  const compData = await compRes.json();
  assert.equal(compData.hasRecords, true);
  assert.ok(compData.comparison.benchmark);
  assert.equal(compData.comparison.benchmark.state, 'Tamil Nadu');

  // 13. Wage Patterns Detection
  const patternRes = await fetch(`${baseUrl}/api/insights/patterns`, {
    headers: authHeaders,
  });
  assert.equal(patternRes.status, 200);
  const patternData = await patternRes.json();
  assert.ok(patternData.summary);
  assert.equal(patternData.summary.totalPromised, 2000);

  // 14. Contractor Reliability Insights
  const contractorRes = await fetch(`${baseUrl}/api/insights/contractors`, {
    headers: authHeaders,
  });
  assert.equal(contractorRes.status, 200);
  const contractorData = await contractorRes.json();
  assert.equal(contractorData.contractors.length, 1);
  assert.equal(contractorData.contractors[0].contractorName, 'Sekar Infra');
  assert.equal(contractorData.contractors[0].totalPromised, 2000);
  assert.equal(contractorData.contractors[0].totalReceived, 1000);
  assert.equal(contractorData.contractors[0].outstandingBalance, 1000);

  // 15. Clean up test user & logs
  await WorkLog.deleteMany({ user: regData.user.id });
  await Payment.deleteMany({ user: regData.user.id });
  await User.findByIdAndDelete(regData.user.id);

  server.close();
  await mongoose.disconnect();
});
