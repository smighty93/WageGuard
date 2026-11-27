import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import { fetchHealth, fetchWorkLogs } from '../services/api';

const STATUS_LABELS = {
  paid: 'Paid',
  partial: 'Part-paid',
  unpaid: 'Unpaid',
};

export default function Home() {
  const { user, logout } = useAuth();
  const [apiStatus, setApiStatus] = useState('Checking...');
  const [logs, setLogs] = useState([]);
  const [summary, setSummary] = useState({
    totalPromised: 0,
    totalReceived: 0,
    totalShortfall: 0,
    count: 0,
  });
  const [loadingLogs, setLoadingLogs] = useState(true);
  const [logsError, setLogsError] = useState('');

  useEffect(() => {
    fetchHealth()
      .then((data) => setApiStatus(`${data.service}: ${data.status}`))
      .catch(() => setApiStatus('API unreachable'));

    fetchWorkLogs()
      .then((data) => {
        setLogs(data.logs);
        setSummary(data.summary);
      })
      .catch((err) => setLogsError(err.message))
      .finally(() => setLoadingLogs(false));
  }, []);

  return (
    <main className="page-container">
      <section className="card stack">
        <div className="row-between">
          <div>
            <h1>WageGuard</h1>
            <p className="muted">
              {user.name} • {user.phone}
            </p>
          </div>
          <button type="button" className="btn-secondary" onClick={logout}>
            Log Out
          </button>
        </div>

        <Link to="/log-work" className="btn-primary btn-link">
          + Log Workday
        </Link>

        <div className="summary-grid">
          <div className="summary-tile">
            <span>Promised</span>
            <strong>₹{summary.totalPromised}</strong>
          </div>
          <div className="summary-tile">
            <span>Received</span>
            <strong>₹{summary.totalReceived}</strong>
          </div>
          <div className="summary-tile summary-shortfall">
            <span>Shortfall</span>
            <strong>₹{summary.totalShortfall}</strong>
          </div>
        </div>

        <div>
          <h2>Recent Work Logs ({summary.count})</h2>
          {loadingLogs && <p className="muted">Loading work logs...</p>}
          {logsError && (
            <p className="error-banner" role="alert">
              {logsError}
            </p>
          )}
          {!loadingLogs && !logsError && logs.length === 0 && (
            <p className="muted">No workdays logged yet. Tap "+ Log Workday" to add your first entry.</p>
          )}

          <ul className="log-list">
            {logs.map((entry) => (
              <li key={entry._id} className="log-item">
                <div className="row-between">
                  <strong>{entry.date}</strong>
                  <span className={`status-badge status-${entry.status}`}>
                    {STATUS_LABELS[entry.status] || entry.status}
                  </span>
                </div>
                <p className="muted">
                  {entry.hours} hrs • Promised ₹{entry.promisedAmount} • Received ₹{entry.receivedAmount}
                </p>
                {entry.shortfall > 0 && (
                  <p className="shortfall-text">Shortfall: ₹{entry.shortfall}</p>
                )}
                {(entry.contractorName || entry.site) && (
                  <p className="muted">
                    {[entry.contractorName, entry.site].filter(Boolean).join(' • ')}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </div>

        <p className="muted small-text">
          {user.state ? `${user.state} • ` : ''}
          {apiStatus}
        </p>
      </section>
    </main>
  );
}
