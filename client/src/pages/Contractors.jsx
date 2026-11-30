import { useEffect, useState } from 'react';
import { fetchContractorInsights } from '../services/api';

export default function Contractors() {
  const [contractors, setContractors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [disclaimer, setDisclaimer] = useState('');

  useEffect(() => {
    fetchContractorInsights()
      .then((data) => {
        setContractors(data.contractors || []);
        setDisclaimer(data.disclaimer || '');
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="page-container">
      <div className="stack">
        {/* Header Card */}
        <section className="card stack">
          <div>
            <h1>Contractor Payment Insights</h1>
            <p className="muted small-text">
              Private payment reliability tracking derived exclusively from your own recorded logs.
            </p>
          </div>

          {disclaimer && (
            <div className="info-banner small-text">
              <strong>Worker Privacy Guarantee: </strong>
              {disclaimer}
            </div>
          )}
        </section>

        {/* Contractor List */}
        <section className="card stack">
          <h2>Recorded Contractors ({contractors.length})</h2>

          {loading && <p className="muted">Calculating contractor metrics...</p>}
          {error && <p className="error-banner">{error}</p>}

          {!loading && !error && contractors.length === 0 && (
            <div style={{ textAlign: 'center', padding: '2rem 1rem' }}>
              <p className="muted">
                No contractor records found. Whenever you log a workday, enter the contractor's
                name to build your private payment reliability ledger.
              </p>
            </div>
          )}

          <div className="stack">
            {contractors.map((c) => (
              <div key={c.contractorName} className="contractor-card">
                <div className="row-between">
                  <div>
                    <h3 style={{ margin: 0 }}>{c.contractorName}</h3>
                    <span className="muted small-text">
                      {c.workdays} workdays • {c.totalHours} hrs worked
                    </span>
                  </div>
                  <span className={`grade-badge grade-${c.reliabilityBadge}`}>
                    {c.reliabilityLabel}
                  </span>
                </div>

                <div className="summary-grid">
                  <div className="summary-tile">
                    <span>Promised</span>
                    <strong>₹{c.totalPromised}</strong>
                  </div>
                  <div className="summary-tile summary-received">
                    <span>Received</span>
                    <strong>₹{c.totalReceived}</strong>
                  </div>
                  <div className="summary-tile summary-shortfall">
                    <span>Balance Due</span>
                    <strong>₹{c.outstandingBalance}</strong>
                  </div>
                </div>

                <div
                  className="row-between small-text"
                  style={{
                    background: 'var(--bg)',
                    padding: '0.5rem 0.75rem',
                    borderRadius: '6px',
                    border: '1px solid var(--border)',
                  }}
                >
                  <span>
                    Payment Settlement Rate: <strong>{c.paymentRate}%</strong>
                  </span>
                  <span>
                    Paid Days: <strong>{c.paidWorkdays}</strong> • Partial:{' '}
                    <strong>{c.partialWorkdays}</strong> • Unpaid: <strong>{c.unpaidWorkdays}</strong>
                  </span>
                  {c.averagePaymentDelayDays > 0 && (
                    <span>
                      Avg Delay: <strong>{c.averagePaymentDelayDays} days</strong>
                    </span>
                  )}
                </div>

                <p className="small-text muted" style={{ margin: 0 }}>
                  {c.explanation}
                </p>

                {c.sitesWorked && c.sitesWorked.length > 0 && (
                  <p className="small-text muted" style={{ margin: 0 }}>
                    Work sites recorded: {c.sitesWorked.join(', ')}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
