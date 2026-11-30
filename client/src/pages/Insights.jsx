import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchWagePatterns } from '../services/api';

export default function Insights() {
  const [data, setData] = useState({
    insights: [],
    monthlyTrends: [],
    summary: {},
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchWagePatterns()
      .then((res) => setData(res))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="page-container">
      <div className="stack">
        {/* Top Header Card */}
        <section className="card stack">
          <div>
            <h1>Wage Patterns & Insights</h1>
            <p className="muted small-text">
              Transparent, rule-based analysis of your recorded wage payments and shortfall trends.
            </p>
          </div>

          <div className="summary-grid">
            <div className="summary-tile">
              <span>Collection Rate</span>
              <strong style={{ color: '#15803d' }}>{data.summary?.collectionRate || 0}%</strong>
            </div>
            <div className="summary-tile">
              <span>Unpaid Workdays</span>
              <strong style={{ color: '#b91c1c' }}>{data.summary?.unpaidCount || 0}</strong>
            </div>
            <div className="summary-tile">
              <span>Part-Paid Days</span>
              <strong style={{ color: '#92400e' }}>{data.summary?.partialCount || 0}</strong>
            </div>
          </div>
        </section>

        {/* Explainable Insights Cards */}
        <section className="card stack">
          <h2>Detected Wage Patterns ({data.insights?.length || 0})</h2>

          {loading && <p className="muted">Analyzing wage logs and payment records...</p>}
          {error && <p className="error-banner">{error}</p>}

          {!loading && !error && data.insights?.length === 0 && (
            <div style={{ textAlign: 'center', padding: '1.5rem 1rem' }}>
              <p className="muted">
                No negative wage patterns or recurring payment shortfalls detected in your recorded
                work history!
              </p>
              <Link to="/log-work" className="btn-secondary btn-sm" style={{ marginTop: '0.5rem' }}>
                + Continue Logging Daily Work
              </Link>
            </div>
          )}

          <div className="stack">
            {data.insights?.map((insight) => (
              <div key={insight.id} className={`insight-card insight-${insight.severity}`}>
                <div className="row-between">
                  <strong style={{ fontSize: '1.05rem' }}>{insight.title}</strong>
                  <span
                    style={{
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      padding: '0.15rem 0.5rem',
                      borderRadius: '4px',
                      background:
                        insight.severity === 'alert'
                          ? '#fee2e2'
                          : insight.severity === 'warning'
                          ? '#fef3c7'
                          : '#dbeafe',
                      color:
                        insight.severity === 'alert'
                          ? '#991b1b'
                          : insight.severity === 'warning'
                          ? '#92400e'
                          : '#1e40af',
                    }}
                  >
                    {insight.severity}
                  </span>
                </div>

                <p className="small-text" style={{ margin: 0 }}>
                  {insight.message}
                </p>

                {/* Supporting Records Table */}
                {insight.supportingRecords && insight.supportingRecords.length > 0 && (
                  <div
                    style={{
                      background: 'rgba(255, 255, 255, 0.7)',
                      padding: '0.65rem',
                      borderRadius: '6px',
                      border: '1px solid var(--border)',
                      marginTop: '0.25rem',
                    }}
                  >
                    <span
                      className="small-text"
                      style={{ fontWeight: 600, display: 'block', marginBottom: '0.25rem' }}
                    >
                      Contributing Recorded Entries:
                    </span>
                    <ul
                      style={{
                        margin: 0,
                        paddingLeft: '1.25rem',
                        fontSize: '0.85rem',
                        color: 'var(--text)',
                      }}
                    >
                      {insight.supportingRecords.map((rec, i) => (
                        <li key={i} style={{ marginBottom: '0.15rem' }}>
                          {rec.date ? `${rec.date} • ` : ''}
                          {rec.workDate ? `Work: ${rec.workDate} → Paid: ${rec.paymentDate} ` : ''}
                          {rec.contractor ? `Contractor: ${rec.contractor} • ` : ''}
                          {rec.delayDays !== undefined
                            ? `Delay: ${rec.delayDays} days • Amount: ₹${rec.amount}`
                            : rec.balance !== undefined
                            ? `Promised ₹${rec.promised}, Recv ₹${rec.received}, Shortfall ₹${rec.balance}`
                            : rec.shortfall !== undefined
                            ? `Shortfall ₹${rec.shortfall}`
                            : `Amount ₹${rec.amount || rec.promised}`}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div
                  className="small-text muted"
                  style={{
                    background: 'var(--bg)',
                    padding: '0.5rem',
                    borderRadius: '6px',
                    marginTop: '0.25rem',
                  }}
                >
                  <strong>Recommended Step: </strong>
                  {insight.recommendation}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Monthly Earnings & Trends */}
        {data.monthlyTrends && data.monthlyTrends.length > 0 && (
          <section className="card stack">
            <h2>Monthly Earnings Summary & Growth</h2>
            <div style={{ overflowX: 'auto' }}>
              <table className="payments-table">
                <thead>
                  <tr>
                    <th>Month</th>
                    <th>Days</th>
                    <th>Hours</th>
                    <th>Promised</th>
                    <th>Received</th>
                    <th>Shortfall</th>
                    <th>MoM Growth</th>
                  </tr>
                </thead>
                <tbody>
                  {data.monthlyTrends.map((t) => (
                    <tr key={t.month}>
                      <td style={{ fontWeight: 700 }}>{t.month}</td>
                      <td>{t.workdays}</td>
                      <td>{t.hours}</td>
                      <td>₹{t.promised}</td>
                      <td style={{ color: '#15803d', fontWeight: 600 }}>₹{t.received}</td>
                      <td
                        style={{
                          color: t.shortfall > 0 ? '#b91c1c' : 'inherit',
                          fontWeight: t.shortfall > 0 ? 700 : 400,
                        }}
                      >
                        ₹{t.shortfall}
                      </td>
                      <td
                        style={{
                          fontWeight: 600,
                          color: t.momGrowth > 0 ? '#15803d' : t.momGrowth < 0 ? '#b91c1c' : 'inherit',
                        }}
                      >
                        {t.momGrowth > 0 ? `+${t.momGrowth}%` : `${t.momGrowth}%`}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
