import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Modal from '../components/Modal';
import WageChart from '../components/WageChart';
import { useAuth } from '../context/useAuth';
import {
  addWorkLogPayment,
  deleteWorkLog,
  fetchWageComparison,
  fetchWagePatterns,
  fetchWorkLogs,
} from '../services/api';

const STATUS_LABELS = {
  paid: 'Paid',
  partial: 'Part-paid',
  unpaid: 'Unpaid',
};

function getIsoDateDaysAgo(days) {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString().slice(0, 10);
}

export default function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [logs, setLogs] = useState([]);
  const [summary, setSummary] = useState({
    totalPromised: 0,
    totalReceived: 0,
    totalShortfall: 0,
    totalHours: 0,
    count: 0,
    paidCount: 0,
    partialCount: 0,
    unpaidCount: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [monthlyTrends, setMonthlyTrends] = useState([]);
  const [benchmarkComp, setBenchmarkComp] = useState(null);

  // Filters
  const [dateFilter, setDateFilter] = useState('all'); // 'all' | 'month' | 'week'
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchKeyword, setSearchKeyword] = useState('');

  // Modals state
  const [paymentModalLog, setPaymentModalLog] = useState(null);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentDate, setPaymentDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [paymentDesc, setPaymentDesc] = useState('');
  const [paymentSubmitting, setPaymentSubmitting] = useState(false);
  const [paymentError, setPaymentError] = useState('');

  const [deleteModalLog, setDeleteModalLog] = useState(null);
  const [deleteSubmitting, setDeleteSubmitting] = useState(false);

  const loadData = useCallback((showSpinner = false) => {
    if (showSpinner) setLoading(true);
    const filters = {
      status: statusFilter,
      search: searchKeyword,
    };

    if (dateFilter === 'week') {
      filters.startDate = getIsoDateDaysAgo(7);
    } else if (dateFilter === 'month') {
      filters.startDate = getIsoDateDaysAgo(30);
    }

    Promise.all([
      fetchWorkLogs(filters),
      fetchWagePatterns().catch(() => ({ monthlyTrends: [] })),
      fetchWageComparison().catch(() => null),
    ])
      .then(([logsData, patternsData, benchData]) => {
        setLogs(logsData.logs || []);
        setSummary(logsData.summary || {});
        if (patternsData?.monthlyTrends) {
          setMonthlyTrends(patternsData.monthlyTrends);
        }
        if (benchData?.comparison) {
          setBenchmarkComp(benchData.comparison);
        }
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [dateFilter, statusFilter, searchKeyword]);

  useEffect(() => {
    let cancelled = false;
    const filters = {
      status: statusFilter,
      search: searchKeyword,
    };

    if (dateFilter === 'week') {
      filters.startDate = getIsoDateDaysAgo(7);
    } else if (dateFilter === 'month') {
      filters.startDate = getIsoDateDaysAgo(30);
    }

    Promise.all([
      fetchWorkLogs(filters),
      fetchWagePatterns().catch(() => ({ monthlyTrends: [] })),
      fetchWageComparison().catch(() => null),
    ])
      .then(([logsData, patternsData, benchData]) => {
        if (cancelled) return;
        setLogs(logsData.logs || []);
        setSummary(logsData.summary || {});
        if (patternsData?.monthlyTrends) {
          setMonthlyTrends(patternsData.monthlyTrends);
        }
        if (benchData?.comparison) {
          setBenchmarkComp(benchData.comparison);
        }
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [dateFilter, statusFilter, searchKeyword]);

  async function handleAddPaymentSubmit(e) {
    e.preventDefault();
    if (!paymentModalLog) return;
    setPaymentError('');
    setPaymentSubmitting(true);

    try {
      await addWorkLogPayment(paymentModalLog._id, {
        amount: Number(paymentAmount),
        paymentDate,
        paymentMethod,
        description: paymentDesc,
      });
      setPaymentModalLog(null);
      setPaymentAmount('');
      setPaymentDesc('');
      loadData();
    } catch (err) {
      setPaymentError(err.message);
    } finally {
      setPaymentSubmitting(false);
    }
  }

  async function handleDeleteConfirm() {
    if (!deleteModalLog) return;
    setDeleteSubmitting(true);
    try {
      await deleteWorkLog(deleteModalLog._id);
      setDeleteModalLog(null);
      loadData();
    } catch (err) {
      alert(err.message);
    } finally {
      setDeleteSubmitting(false);
    }
  }

  return (
    <main className="page-container">
      <div className="stack">
        {/* Top Header Card */}
        <section className="card stack">
          <div className="row-between">
            <div>
              <h1 style={{ marginBottom: '0.15rem' }}>Digital Wage Ledger</h1>
              <p className="muted small-text">
                {user.name} • {user.phone} {user.state ? `• ${user.state}` : ''}
              </p>
            </div>
            <Link to="/log-work" className="btn-primary" style={{ padding: '0.5rem 1rem' }}>
              + Log Workday
            </Link>
          </div>

          {/* Primary Wage Summary Cards */}
          <div className="summary-grid">
            <div className="summary-tile">
              <span>Promised</span>
              <strong>₹{summary.totalPromised?.toLocaleString('en-IN') || 0}</strong>
            </div>
            <div className="summary-tile summary-received">
              <span>Received</span>
              <strong>₹{summary.totalReceived?.toLocaleString('en-IN') || 0}</strong>
            </div>
            <div className="summary-tile summary-shortfall">
              <span>Shortfall</span>
              <strong>₹{summary.totalShortfall?.toLocaleString('en-IN') || 0}</strong>
            </div>
          </div>

          {/* Secondary stats row */}
          <div
            className="row-between small-text"
            style={{
              background: 'var(--bg)',
              padding: '0.5rem 0.75rem',
              borderRadius: '8px',
              border: '1px solid var(--border)',
            }}
          >
            <span>
              <strong>{summary.count || 0}</strong> total workdays
            </span>
            <span>
              <strong>{summary.totalHours || 0}</strong> total hours
            </span>
            <span>
              Collection Rate:{' '}
              <strong>
                {summary.totalPromised > 0
                  ? Math.round((summary.totalReceived / summary.totalPromised) * 100)
                  : 0}
                %
              </strong>
            </span>
          </div>

          {/* Chart & Status Distribution */}
          <WageChart summary={summary} monthlyTrends={monthlyTrends} />

          {/* Benchmark comparison quick alert */}
          {benchmarkComp && benchmarkComp.benchmarkFound && (
            <div
              className={`benchmark-badge ${
                benchmarkComp.status === 'at_or_above_benchmark'
                  ? 'benchmark-above'
                  : 'benchmark-below'
              }`}
              style={{ justifyContent: 'space-between', padding: '0.55rem 0.85rem' }}
            >
              <span>
                {benchmarkComp.status === 'at_or_above_benchmark'
                  ? '✓ Rate meets state benchmark'
                  : '⚠️ Rate below state benchmark'}
                : {benchmarkComp.benchmark?.state} (₹
                {benchmarkComp.benchmark?.dailyWageRate}/day)
              </span>
              <Link
                to="/benchmarks"
                style={{ color: 'inherit', fontWeight: 700, textDecoration: 'underline' }}
              >
                View
              </Link>
            </div>
          )}
        </section>

        {/* Filter Card */}
        <section className="filter-card">
          <div className="row-between">
            <div className="filter-chips">
              <button
                type="button"
                className={`filter-chip ${dateFilter === 'all' ? 'active' : ''}`}
                onClick={() => setDateFilter('all')}
              >
                All Time
              </button>
              <button
                type="button"
                className={`filter-chip ${dateFilter === 'month' ? 'active' : ''}`}
                onClick={() => setDateFilter('month')}
              >
                Last 30 Days
              </button>
              <button
                type="button"
                className={`filter-chip ${dateFilter === 'week' ? 'active' : ''}`}
                onClick={() => setDateFilter('week')}
              >
                Last 7 Days
              </button>
            </div>

            <div className="filter-chips">
              <button
                type="button"
                className={`filter-chip ${statusFilter === 'all' ? 'active' : ''}`}
                onClick={() => setStatusFilter('all')}
              >
                All
              </button>
              <button
                type="button"
                className={`filter-chip ${statusFilter === 'unpaid' ? 'active' : ''}`}
                onClick={() => setStatusFilter('unpaid')}
              >
                Unpaid
              </button>
              <button
                type="button"
                className={`filter-chip ${statusFilter === 'partial' ? 'active' : ''}`}
                onClick={() => setStatusFilter('partial')}
              >
                Partial
              </button>
              <button
                type="button"
                className={`filter-chip ${statusFilter === 'paid' ? 'active' : ''}`}
                onClick={() => setStatusFilter('paid')}
              >
                Paid
              </button>
            </div>
          </div>

          <input
            type="search"
            placeholder="Search by contractor, site, or notes..."
            value={searchKeyword}
            onChange={(e) => setSearchKeyword(e.target.value)}
            style={{
              padding: '0.5rem 0.75rem',
              borderRadius: '8px',
              border: '1px solid var(--border)',
              fontSize: '0.9rem',
              background: 'var(--surface)',
            }}
          />
        </section>

        {/* Work Log List */}
        <section className="card stack">
          <div className="row-between">
            <h2>Work Records ({logs.length})</h2>
            <Link to="/log-work" className="btn-secondary btn-sm">
              + Add Workday
            </Link>
          </div>

          {loading && <p className="muted">Loading work records...</p>}
          {error && <p className="error-banner">{error}</p>}

          {!loading && !error && logs.length === 0 && (
            <div style={{ textAlign: 'center', padding: '2rem 1rem' }}>
              <p className="muted" style={{ marginBottom: '1rem' }}>
                No work records found matching the selected filters.
              </p>
              <Link to="/log-work" className="btn-primary">
                + Log Your First Workday
              </Link>
            </div>
          )}

          <ul className="log-list">
            {logs.map((entry) => (
              <li key={entry._id} className="log-item">
                <div className="row-between">
                  <div>
                    <strong>{entry.date}</strong>
                    <span className="muted small-text" style={{ marginLeft: '0.5rem' }}>
                      ({entry.hours} hrs)
                    </span>
                  </div>
                  <span className={`status-badge status-${entry.status}`}>
                    {STATUS_LABELS[entry.status] || entry.status}
                  </span>
                </div>

                <div className="row-between" style={{ fontSize: '0.95rem' }}>
                  <span>
                    Promised: <strong>₹{entry.promisedAmount}</strong>
                  </span>
                  <span>
                    Received: <strong style={{ color: '#15803d' }}>₹{entry.receivedAmount}</strong>
                  </span>
                  {entry.shortfall > 0 ? (
                    <span className="shortfall-text">Shortfall: ₹{entry.shortfall}</span>
                  ) : (
                    <span style={{ color: '#15803d', fontWeight: 600 }}>Cleared ✓</span>
                  )}
                </div>

                {(entry.contractorName || entry.site) && (
                  <p className="muted small-text">
                    {[
                      entry.contractorName ? `Contractor: ${entry.contractorName}` : '',
                      entry.site ? `Site: ${entry.site}` : '',
                    ]
                      .filter(Boolean)
                      .join(' • ')}
                  </p>
                )}

                {entry.notes && (
                  <p
                    className="small-text"
                    style={{
                      background: 'var(--bg)',
                      padding: '0.35rem 0.5rem',
                      borderRadius: '6px',
                      margin: 0,
                    }}
                  >
                    Note: {entry.notes}
                  </p>
                )}

                {/* Action buttons */}
                <div
                  style={{
                    display: 'flex',
                    gap: '0.5rem',
                    justifyContent: 'flex-end',
                    marginTop: '0.35rem',
                    paddingTop: '0.45rem',
                    borderTop: '1px solid #f1f5f9',
                  }}
                >
                  <button
                    type="button"
                    className="btn-secondary btn-sm"
                    onClick={() => navigate(`/workday/${entry._id}`)}
                  >
                    View & Payments
                  </button>
                  {entry.shortfall > 0 && (
                    <button
                      type="button"
                      className="btn-primary btn-sm"
                      onClick={() => {
                        setPaymentModalLog(entry);
                        setPaymentAmount(String(entry.shortfall));
                      }}
                    >
                      + Add Pay
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn-danger btn-sm"
                    onClick={() => setDeleteModalLog(entry)}
                    title="Delete workday"
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Add Payment Modal */}
      <Modal
        isOpen={Boolean(paymentModalLog)}
        onClose={() => setPaymentModalLog(null)}
        title="Record Payment"
      >
        {paymentModalLog && (
          <form onSubmit={handleAddPaymentSubmit} className="stack">
            <p className="muted small-text">
              Recording payment for {paymentModalLog.date} • Outstanding balance: ₹
              {paymentModalLog.shortfall}
            </p>

            {paymentError && <p className="error-banner">{paymentError}</p>}

            <label className="field">
              <span>Payment Amount (₹)</span>
              <input
                type="number"
                min="1"
                required
                value={paymentAmount}
                onChange={(e) => setPaymentAmount(e.target.value)}
              />
            </label>

            <label className="field">
              <span>Payment Date</span>
              <input
                type="date"
                required
                value={paymentDate}
                onChange={(e) => setPaymentDate(e.target.value)}
              />
            </label>

            <label className="field">
              <span>Payment Method</span>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
              >
                <option value="cash">Cash</option>
                <option value="upi">UPI / GPay / PhonePe</option>
                <option value="bank_transfer">Bank Transfer / NEFT</option>
                <option value="cheque">Cheque</option>
                <option value="other">Other</option>
              </select>
            </label>

            <label className="field">
              <span>Description / Reference (optional)</span>
              <input
                type="text"
                placeholder="e.g. Evening cash advance"
                value={paymentDesc}
                onChange={(e) => setPaymentDesc(e.target.value)}
              />
            </label>

            <button type="submit" className="btn-primary" disabled={paymentSubmitting}>
              {paymentSubmitting ? 'Saving...' : 'Save Payment'}
            </button>
          </form>
        )}
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(deleteModalLog)}
        onClose={() => setDeleteModalLog(null)}
        title="Confirm Deletion"
      >
        {deleteModalLog && (
          <div className="stack">
            <p>
              Are you sure you want to delete the workday record for{' '}
              <strong>{deleteModalLog.date}</strong> (Promised ₹
              {deleteModalLog.promisedAmount})?
            </p>
            <p className="small-text muted">
              All associated payment records for this workday will also be removed. This action
              cannot be undone.
            </p>
            <div className="row-between" style={{ justifyContent: 'flex-end', gap: '0.75rem' }}>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setDeleteModalLog(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn-danger"
                disabled={deleteSubmitting}
                onClick={handleDeleteConfirm}
              >
                {deleteSubmitting ? 'Deleting...' : 'Delete Workday'}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </main>
  );
}
