import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Modal from '../components/Modal';
import {
  addWorkLogPayment,
  deleteWorkLog,
  deleteWorkLogPayment,
  fetchWorkLogById,
  updateWorkLog,
} from '../services/api';

const STATUS_LABELS = {
  paid: 'Paid in Full',
  partial: 'Partially Paid',
  unpaid: 'Unpaid',
};

export default function WorkdayDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [log, setLog] = useState(null);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Add Payment Modal State
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentDate, setPaymentDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [paymentDesc, setPaymentDesc] = useState('');
  const [paymentSubmitting, setPaymentSubmitting] = useState(false);
  const [paymentError, setPaymentError] = useState('');

  // Edit Workday Modal State
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editForm, setEditForm] = useState({
    date: '',
    hours: '',
    promisedAmount: '',
    contractorName: '',
    site: '',
    notes: '',
  });
  const [editSubmitting, setEditSubmitting] = useState(false);
  const [editError, setEditError] = useState('');

  // Delete Workday Modal State
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleteSubmitting, setDeleteSubmitting] = useState(false);

  const loadDetails = useCallback((showSpinner = false) => {
    if (showSpinner) setLoading(true);
    fetchWorkLogById(id)
      .then((data) => {
        setLog(data.log);
        setPayments(data.payments || []);
        setEditForm({
          date: data.log.date,
          hours: String(data.log.hours),
          promisedAmount: String(data.log.promisedAmount),
          contractorName: data.log.contractorName || '',
          site: data.log.site || '',
          notes: data.log.notes || '',
        });
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    let cancelled = false;
    fetchWorkLogById(id)
      .then((data) => {
        if (cancelled) return;
        setLog(data.log);
        setPayments(data.payments || []);
        setEditForm({
          date: data.log.date,
          hours: String(data.log.hours),
          promisedAmount: String(data.log.promisedAmount),
          contractorName: data.log.contractorName || '',
          site: data.log.site || '',
          notes: data.log.notes || '',
        });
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
  }, [id]);

  async function handleAddPayment(e) {
    e.preventDefault();
    setPaymentError('');
    setPaymentSubmitting(true);

    try {
      await addWorkLogPayment(id, {
        amount: Number(paymentAmount),
        paymentDate,
        paymentMethod,
        description: paymentDesc,
      });
      setPaymentModalOpen(false);
      setPaymentAmount('');
      setPaymentDesc('');
      loadDetails();
    } catch (err) {
      setPaymentError(err.message);
    } finally {
      setPaymentSubmitting(false);
    }
  }

  async function handleDeletePayment(paymentId) {
    if (!window.confirm('Delete this payment entry? The workday shortfall will be recalculated.')) {
      return;
    }
    try {
      await deleteWorkLogPayment(id, paymentId);
      loadDetails();
    } catch (err) {
      alert(err.message);
    }
  }

  async function handleEditWorkday(e) {
    e.preventDefault();
    setEditError('');
    setEditSubmitting(true);

    try {
      await updateWorkLog(id, {
        date: editForm.date,
        hours: Number(editForm.hours),
        promisedAmount: Number(editForm.promisedAmount),
        contractorName: editForm.contractorName,
        site: editForm.site,
        notes: editForm.notes,
      });
      setEditModalOpen(false);
      loadDetails();
    } catch (err) {
      setEditError(err.message);
    } finally {
      setEditSubmitting(false);
    }
  }

  async function handleDeleteWorkday() {
    setDeleteSubmitting(true);
    try {
      await deleteWorkLog(id);
      navigate('/', { replace: true });
    } catch (err) {
      alert(err.message);
      setDeleteSubmitting(false);
    }
  }

  if (loading) {
    return (
      <main className="page-container">
        <section className="card">
          <p className="muted">Loading workday details...</p>
        </section>
      </main>
    );
  }

  if (error || !log) {
    return (
      <main className="page-container">
        <section className="card stack">
          <p className="error-banner">{error || 'Workday record not found'}</p>
          <button type="button" className="btn-secondary" onClick={() => navigate('/')}>
            ← Back to Ledger
          </button>
        </section>
      </main>
    );
  }

  return (
    <main className="page-container">
      <div className="stack">
        {/* Top Header Card */}
        <section className="card stack">
          <div className="row-between">
            <button
              type="button"
              className="btn-secondary btn-sm"
              onClick={() => navigate('/')}
            >
              ← Back to Ledger
            </button>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                type="button"
                className="btn-secondary btn-sm"
                onClick={() => setEditModalOpen(true)}
              >
                Edit Workday
              </button>
              <button
                type="button"
                className="btn-danger btn-sm"
                onClick={() => setDeleteModalOpen(true)}
              >
                Delete
              </button>
            </div>
          </div>

          <div className="row-between">
            <div>
              <h1 style={{ marginBottom: '0.2rem' }}>Workday: {log.date}</h1>
              <p className="muted small-text">
                {log.hours} Hours Worked • Effective Rate: ₹
                {Math.round((log.promisedAmount / log.hours) * 10) / 10}/hr
              </p>
            </div>
            <span className={`status-badge status-${log.status}`}>
              {STATUS_LABELS[log.status] || log.status}
            </span>
          </div>

          {/* Wage Balances */}
          <div className="summary-grid">
            <div className="summary-tile">
              <span>Promised Wage</span>
              <strong>₹{log.promisedAmount}</strong>
            </div>
            <div className="summary-tile summary-received">
              <span>Total Received</span>
              <strong>₹{log.receivedAmount}</strong>
            </div>
            <div className="summary-tile summary-shortfall">
              <span>Balance Shortfall</span>
              <strong>₹{log.shortfall}</strong>
            </div>
          </div>

          {/* Workday Attributes */}
          <dl className="profile-list">
            <div>
              <dt>Contractor / Employer</dt>
              <dd>{log.contractorName || 'Not specified'}</dd>
            </div>
            <div>
              <dt>Work Site</dt>
              <dd>{log.site || 'Not specified'}</dd>
            </div>
            <div>
              <dt>Hours Logged</dt>
              <dd>{log.hours} hrs</dd>
            </div>
            <div>
              <dt>Payment Status</dt>
              <dd style={{ textTransform: 'capitalize' }}>{log.status}</dd>
            </div>
            {log.notes && (
              <div style={{ gridColumn: 'span 2' }}>
                <dt>Notes</dt>
                <dd style={{ fontWeight: 'normal', marginTop: '0.2rem' }}>{log.notes}</dd>
              </div>
            )}
          </dl>
        </section>

        {/* Payment History & Multiple Partial Payments Module */}
        <section className="card stack">
          <div className="row-between">
            <div>
              <h2>Recorded Payments ({payments.length})</h2>
              <p className="muted small-text">
                All partial or full payments received for this workday.
              </p>
            </div>
            <button
              type="button"
              className="btn-primary btn-sm"
              onClick={() => {
                setPaymentAmount(log.shortfall > 0 ? String(log.shortfall) : '');
                setPaymentModalOpen(true);
              }}
            >
              + Record Payment
            </button>
          </div>

          {payments.length === 0 ? (
            <div
              style={{
                background: 'var(--bg)',
                padding: '1.25rem',
                borderRadius: '8px',
                textAlign: 'center',
              }}
            >
              <p className="muted small-text">
                No payments recorded yet for this workday. Outstanding balance is ₹{log.shortfall}.
              </p>
              <button
                type="button"
                className="btn-primary btn-sm"
                style={{ marginTop: '0.5rem' }}
                onClick={() => {
                  setPaymentAmount(String(log.shortfall));
                  setPaymentModalOpen(true);
                }}
              >
                Record Payment Received
              </button>
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table className="payments-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Amount</th>
                    <th>Mode</th>
                    <th>Notes</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((p) => (
                    <tr key={p._id}>
                      <td style={{ fontWeight: 600 }}>{p.paymentDate}</td>
                      <td style={{ color: '#15803d', fontWeight: 700 }}>₹{p.amount}</td>
                      <td>
                        <span
                          style={{
                            background: '#f1f5f9',
                            padding: '0.15rem 0.45rem',
                            borderRadius: '4px',
                            fontSize: '0.78rem',
                            textTransform: 'uppercase',
                          }}
                        >
                          {p.paymentMethod}
                        </span>
                      </td>
                      <td className="muted small-text">{p.description || '—'}</td>
                      <td>
                        <button
                          type="button"
                          className="btn-danger btn-sm"
                          style={{ minHeight: '28px', padding: '0.2rem 0.5rem', fontSize: '0.75rem' }}
                          onClick={() => handleDeletePayment(p._id)}
                          title="Delete this payment entry"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      {/* Record Payment Modal */}
      <Modal
        isOpen={paymentModalOpen}
        onClose={() => setPaymentModalOpen(false)}
        title="Record Received Payment"
      >
        <form onSubmit={handleAddPayment} className="stack">
          <p className="muted small-text">
            Workday: {log.date} • Outstanding Balance: ₹{log.shortfall}
          </p>

          {paymentError && <p className="error-banner">{paymentError}</p>}

          <label className="field">
            <span>Payment Amount (₹)</span>
            <input
              type="number"
              min="1"
              required
              placeholder="e.g. 500"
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
              <option value="upi">UPI (GPay / PhonePe / Paytm)</option>
              <option value="bank_transfer">Bank Transfer / NEFT</option>
              <option value="cheque">Cheque</option>
              <option value="other">Other</option>
            </select>
          </label>

          <label className="field">
            <span>Description / Note (optional)</span>
            <input
              type="text"
              placeholder="e.g. Part payment given on site"
              value={paymentDesc}
              onChange={(e) => setPaymentDesc(e.target.value)}
            />
          </label>

          <button type="submit" className="btn-primary" disabled={paymentSubmitting}>
            {paymentSubmitting ? 'Recording Payment...' : 'Save Payment'}
          </button>
        </form>
      </Modal>

      {/* Edit Workday Modal */}
      <Modal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        title="Edit Workday Details"
      >
        <form onSubmit={handleEditWorkday} className="stack">
          {editError && <p className="error-banner">{editError}</p>}

          <label className="field">
            <span>Work Date</span>
            <input
              type="date"
              required
              value={editForm.date}
              onChange={(e) => setEditForm({ ...editForm, date: e.target.value })}
            />
          </label>

          <label className="field">
            <span>Hours Worked</span>
            <input
              type="number"
              step="0.5"
              min="0.1"
              max="24"
              required
              value={editForm.hours}
              onChange={(e) => setEditForm({ ...editForm, hours: e.target.value })}
            />
          </label>

          <label className="field">
            <span>Promised Wage (₹)</span>
            <input
              type="number"
              min="0"
              required
              value={editForm.promisedAmount}
              onChange={(e) => setEditForm({ ...editForm, promisedAmount: e.target.value })}
            />
          </label>

          <label className="field">
            <span>Contractor Name</span>
            <input
              type="text"
              placeholder="e.g. Kumar"
              value={editForm.contractorName}
              onChange={(e) => setEditForm({ ...editForm, contractorName: e.target.value })}
            />
          </label>

          <label className="field">
            <span>Work Site</span>
            <input
              type="text"
              placeholder="e.g. Metro site"
              value={editForm.site}
              onChange={(e) => setEditForm({ ...editForm, site: e.target.value })}
            />
          </label>

          <label className="field">
            <span>Notes</span>
            <textarea
              value={editForm.notes}
              onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })}
            />
          </label>

          <button type="submit" className="btn-primary" disabled={editSubmitting}>
            {editSubmitting ? 'Updating...' : 'Save Changes'}
          </button>
        </form>
      </Modal>

      {/* Delete Workday Confirmation Modal */}
      <Modal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title="Delete Workday Record"
      >
        <div className="stack">
          <p>
            Are you sure you want to permanently delete this workday record for{' '}
            <strong>{log.date}</strong>?
          </p>
          <p className="small-text muted">
            This will also delete all {payments.length} recorded payments associated with this
            workday.
          </p>
          <div className="row-between" style={{ justifyContent: 'flex-end', gap: '0.75rem' }}>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setDeleteModalOpen(false)}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn-danger"
              disabled={deleteSubmitting}
              onClick={handleDeleteWorkday}
            >
              {deleteSubmitting ? 'Deleting...' : 'Confirm Delete'}
            </button>
          </div>
        </div>
      </Modal>
    </main>
  );
}
