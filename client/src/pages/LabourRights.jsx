import { useEffect, useState } from 'react';
import { fetchLabourRights } from '../services/api';

export default function LabourRights() {
  const [data, setData] = useState({
    rights: [],
    disclaimer: '',
    officialHelpline: '',
    officialPortals: [],
  });
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchLabourRights({ search })
      .then((res) => setData(res))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [search]);

  return (
    <main className="page-container">
      <div className="stack">
        {/* Header */}
        <section className="card stack">
          <div>
            <h1>Worker Labour Rights Guide</h1>
            <p className="muted small-text">
              Key provisions under Indian labour statutes, official portals, and grievance helplines.
            </p>
          </div>

          {/* Official Helpline Callout */}
          <div
            style={{
              background: '#ecfdf5',
              border: '1px solid #a7f3d0',
              borderRadius: '8px',
              padding: '0.85rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.5rem',
              flexWrap: 'wrap',
            }}
          >
            <div>
              <strong style={{ color: '#065f46', display: 'block' }}>
                National Labour Toll-Free Helpline
              </strong>
              <span className="small-text muted">
                Ministry of Labour & Employment, Government of India
              </span>
            </div>
            <a
              href="tel:14434"
              className="btn-primary btn-sm"
              style={{ background: '#059669', minHeight: '36px' }}
            >
              📞 Call 14434
            </a>
          </div>

          {/* Educational Disclaimer */}
          {data.disclaimer && (
            <div className="info-banner small-text">
              <strong>Educational Disclaimer: </strong>
              {data.disclaimer}
            </div>
          )}

          {/* Search box */}
          <input
            type="search"
            placeholder="Search rights (e.g. overtime, payment, grievance)..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              padding: '0.6rem 0.75rem',
              borderRadius: '8px',
              border: '1px solid var(--border)',
              fontSize: '0.92rem',
              background: 'var(--surface)',
            }}
          />
        </section>

        {/* Rights Provisions */}
        <section className="card stack">
          <h2>Statutory Rights & Protections</h2>

          {loading && <p className="muted">Loading rights information...</p>}
          {error && <p className="error-banner">{error}</p>}

          <div className="stack">
            {data.rights?.map((r) => (
              <div
                key={r.id}
                style={{
                  border: '1px solid var(--border)',
                  borderRadius: '10px',
                  padding: '1.1rem',
                  background: 'var(--surface)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.55rem',
                }}
              >
                <div className="row-between">
                  <h3 style={{ margin: 0, color: 'var(--primary)', fontSize: '1.05rem' }}>
                    {r.title}
                  </h3>
                  <span
                    style={{
                      background: '#f1f5f9',
                      padding: '0.2rem 0.6rem',
                      borderRadius: '999px',
                      fontSize: '0.78rem',
                      fontWeight: 600,
                    }}
                  >
                    {r.category}
                  </span>
                </div>

                <p style={{ margin: 0, fontWeight: 500 }}>{r.summary}</p>

                <div
                  style={{
                    background: 'var(--bg)',
                    padding: '0.75rem',
                    borderRadius: '6px',
                    fontSize: '0.88rem',
                    borderLeft: '3px solid var(--primary)',
                  }}
                >
                  <strong>Legal Provision: </strong>
                  {r.legalProvision}
                </div>

                {r.practicalSteps && r.practicalSteps.length > 0 && (
                  <div>
                    <span
                      className="small-text"
                      style={{ fontWeight: 600, display: 'block', marginBottom: '0.25rem' }}
                    >
                      Practical Steps for Daily Workers:
                    </span>
                    <ul
                      style={{
                        margin: 0,
                        paddingLeft: '1.25rem',
                        fontSize: '0.85rem',
                        color: 'var(--text)',
                      }}
                    >
                      {r.practicalSteps.map((step, i) => (
                        <li key={i} style={{ marginBottom: '0.2rem' }}>
                          {step}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div
                  className="row-between small-text muted"
                  style={{
                    marginTop: '0.25rem',
                    paddingTop: '0.4rem',
                    borderTop: '1px solid #f1f5f9',
                  }}
                >
                  <span>
                    Authority: {r.officialSource} ({r.effectiveDate})
                  </span>
                  {r.officialUrl && (
                    <a
                      href={r.officialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ color: 'var(--primary)', textDecoration: 'underline' }}
                    >
                      Official Statute ↗
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Official Dispute & Grievance Portals */}
        <section className="card stack">
          <h2>Official Portals & Grievance Redressal</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '0.75rem' }}>
            {data.officialPortals?.map((p) => (
              <div
                key={p.name}
                style={{
                  border: '1px solid var(--border)',
                  borderRadius: '8px',
                  padding: '0.85rem',
                  background: 'var(--surface)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.35rem',
                }}
              >
                <strong style={{ fontSize: '0.95rem' }}>{p.name}</strong>
                <p className="small-text muted" style={{ margin: 0 }}>
                  {p.description}
                </p>
                <a
                  href={p.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary btn-sm"
                  style={{ alignSelf: 'flex-start', marginTop: '0.4rem' }}
                >
                  Open Portal ↗
                </a>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
