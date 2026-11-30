# WageGuard — Intelligent Wage Record and Worker Protection Platform

WageGuard is a mobile-first, full-stack MERN application engineered specifically for daily-wage workers, tradespeople, and informal sector employees to record working hours, track multiple payments, identify wage shortfalls, compare wages against official statutory benchmarks, detect unfair payment patterns, review contractor reliability, and access verified labour rights.

---

## 🛠 Technology Stack

- **Frontend**: React 19, React Router v7, Vite
- **Backend**: Node.js v26, Express.js (ES Modules)
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens) with 4-digit PIN hashed via bcrypt
- **Styling**: Modern, responsive mobile-first fintech CSS
- **Testing**: Node.js Native Test Runner (`node --test`)

---

## 📦 System Architecture & Modules

### 1. Authentication & User Management (Module 1)
- Phone-number-based registration and login with 4-digit security PIN.
- PIN hashing using bcrypt (`10` salt rounds) and session management via JWT.
- User profile management: update name, state, skill tier, and change security PIN.
- Strict user data isolation: all queries and mutations are filtered strictly by `req.user._id`.

### 2. Workday & Wage Management (Module 2)
- Record daily work: Date, hours worked (0.1 - 24 hrs), promised wage, initial amount received, contractor name, work site, and work notes.
- Backend mathematical source of truth:
  $$\text{Shortfall} = \max(\text{Promised Wage} - \text{Total Received}, 0)$$
- Automatic payment status evaluation:
  - `unpaid`: Received amount is 0
  - `partial`: Received amount > 0 and < Promised wage
  - `paid`: Received amount >= Promised wage
- Full CRUD operations: Create, Read (single & paginated list), Edit, and Delete (with payment cascade cleanup).

### 3. Multiple Payment Tracking (Module 3)
- Dedicated `Payment` model linked to `WorkLog` and `User`.
- Supports recording multiple partial installments over time (e.g. ₹300 advance on site + ₹400 via UPI + ₹300 cash settlement).
- Preserves payment history with date, payment method (`cash`, `upi`, `bank_transfer`, `cheque`, `other`), and notes.
- Automatically recalculates total received wages, outstanding shortfall, and status on the parent workday record upon payment addition or deletion.

### 4. Dashboard & Digital Wage Ledger (Module 4)
- Live metric cards: Total Promised, Total Received, Total Shortfall, Hours, and Workdays.
- Visual payment distribution bar (Paid, Partial, Unpaid percentage).
- Monthly wage trend SVG bar chart showing earnings vs shortfall.
- Real-time search and filtering by date range (All Time, Last 30 Days, Last 7 Days), status (`unpaid`, `partial`, `paid`), and text keyword (contractor, site, notes).

### 5. Minimum Wage Benchmark & Wage Intelligence (Module 5)
- Dedicated `WageBenchmark` model storing verified statutory wage rates from official Gazette notifications (e.g. Central Sphere, Tamil Nadu, Delhi, Maharashtra, Karnataka).
- Evaluates worker's effective daily rate ($(\text{Promised} / \text{Hours}) \times 8$) against the official Gazette rate.
- Clear status: `at_or_above_benchmark`, `below_benchmark`, or `benchmark_unavailable`.
- Transparent source citations: Gazette order numbers, publication dates, and government authority URLs.
- Educational disclaimer clarifying that comparisons are reference benchmarks, not legal judgments.

### 6. Wage Pattern Detection & Insights (Module 6)
- Explainable, transparent rule-based pattern engine:
  - **Repeated Unpaid Workdays**: Flags consecutive or multiple unpaid shifts.
  - **Frequent Partial Payments**: Highlights recurring partial payment patterns.
  - **Recurring Wage Shortfalls**: Tracks percentage of workdays with shortfalls.
  - **Payment Delays**: Measures time elapsed between workday date and payment date.
- Lists exact contributing work records and dates for every detected pattern.
- Month-over-month earnings table with workdays, hours, earnings, and growth percentage.

### 7. Labour-Rights Assistance (Module 7)
- Verified statutory protections based on Indian labour legislation (Code on Wages 2019, Minimum Wages Act 1948, Factories Act).
- Key provisions covered: Guaranteed minimum wages, Timely payment schedules, Double-rate overtime pay (2x), Right to wage slips, and Conciliation remedies.
- Direct links to official dispute portals (SAMADHAN, Shram Suvidha, e-Shram, CLC).
- Toll-free National Labour Helpline: **14434**.

### 8. Contractor Reliability Insights (Module 8)
- Private scorecard per contractor based strictly on the worker's recorded logs:
  - Workdays count & hours worked
  - Total promised vs received wages
  - Outstanding balance due
  - Payment settlement rate (%)
  - Average payment delay in days
  - Reliability classification (`Consistent Pay`, `Delayed / Partial`, `Frequent Shortfall`)
- Strictly private to the worker; no public allegations or blacklist.

---

## 🚀 Quick Start Guide

### Prerequisites
- Node.js (v18+)
- MongoDB (running locally or MongoDB Atlas URI)

### 1. Environment Setup

#### Server Configuration (`server/.env`):
```env
PORT=5001
MONGO_URI=mongodb://127.0.0.1:27017/wageguard
CLIENT_URL=http://localhost:5173
JWT_SECRET=wageguard_super_secret_jwt_key
```
*(Note: Port 5001 is used to avoid conflict with macOS ControlCenter/AirPlay which reserves port 5000).*

### 2. Install Dependencies

```bash
# Server dependencies
cd server
npm install

# Client dependencies
cd ../client
npm install
```

### 3. Run the Development Environment

In terminal 1 (Server):
```bash
cd server
npm run dev
```

In terminal 2 (Client):
```bash
cd client
npm run dev
```

Open your browser at `http://localhost:5173`.

---

## 🧪 Testing and Quality Assurance

The project includes unit tests, integration tests, and end-to-end HTTP workflow tests using Node's native test runner (`node --test`), plus Vite production builds and Oxlint code analysis.

### Run All Backend Tests:
```bash
cd server
npm test
```
*Executes 19 tests across wage calculations, shortfall formulas, payment cascades, benchmark comparisons, pattern detection, contractor reliability calculations, user isolation, and live HTTP API routes.*

### Run Frontend Build & Lint:
```bash
cd client
npm run build
npm run lint
```
*Builds production bundles cleanly and verifies 0 warnings and 0 errors.*
