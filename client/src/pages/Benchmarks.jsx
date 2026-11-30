import { useEffect, useState } from 'react';
import { useAuth } from '../context/useAuth';
import {
  calculateCustomWage,
  fetchWageBenchmarks,
  fetchWageComparison,
} from '../services/api';

export default function Benchmarks() {
  const { user } = useAuth();
  const [benchmarks, setBenchmarks] = useState([]);
  const [workerComp, setWorkerComp] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Interactive Calculator State
  const [calcPromised, setCalcPromised] = useState('750');
  const [calcHours, setCalcHours] = useState('8');
  const [calcState, setCalcState] = useState(user?.state || 'Tamil Nadu');
  const [calcSkill, setCalcSkill] = useState(user?.skillLevel || 'unskilled');
  const [calcResult, setCalcResult] = useState(null);
  const [calcLoading, setCalcLoading] = useState(false);

  useEffect(() => {
    Promise.all([
      fetchWageBenchmarks(),
      fetchWageComparison({ state: user?.state, skillLevel: user?.skillLevel }).catch(
        () => null
      ),
    ])
      .then(([benchData, compData]) => {
        setBenchmarks(benchData.benchmarks || []);
        if (compData?.comparison) {
          setWorkerComp(compData);
        }
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [user]);

  async function handleCalculate(e) {
    e.preventDefault();
    setCalcLoading(true);
    try {
      const data = await calculateCustomWage({
        promisedAmount: Number(calcPromised),
        hours: Number(calcHours),
        state: calcState,
        skillLevel: calcSkill,
      });
      setCalcResult(data.comparison);
    } catch (err) {
      alert(err.message);
    } finally {
      setCalcLoading(false);
    }
  }

  return (
    <main className="page-container">
      <div className="stack">
        {/* Page Header */}
        <section className="card stack">
          <div>
            <h1>Minimum Wage Intelligence</h1>
            <p className="muted small-text">
              Official statutory benchmarks from Gazette notifications for comparison and awareness.
            </p>
          </div>

          <div
            className="info-banner small-text"
            style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}
          >
            <strong>Official Source Verification Notice:</strong>
            <span>
              All wage rates listed in WageGuard are sourced exclusively from Gazette
              notifications issued by the Chief Labour Commissioner (Central) and State Labour
              Departments. Rates are never fabricated or estimated.
            </span>
          </div>

          {/* Worker's Profile Comparison Card */}
          {workerComp && (
            <div
              style={{
                border: '1px solid var(--border)',
                borderRadius: '10px',
                padding: '1rem',
                background: 'var(--bg)',
              }}
            >
              <div className="row-between" style={{ marginBottom: '0.5rem' }}>
                <span style={{ fontWeight: 700, fontSize: '1rem' }}>
                  Your Wage vs Official Benchmark
                </span>
                <span
                  className={`benchmark-badge ${
                    workerComp.comparison?.status === 'at_or_above_benchmark'
                      ? 'benchmark-above'
                      : workerComp.comparison?.status === 'below_benchmark'
                      ? 'benchmark-below'
                      : 'benchmark-unavailable'
                  }`}
                >
                  {workerComp.comparison?.status === 'at_or_above_benchmark'
                    ? 'At or Above Benchmark'
                    : workerComp.comparison?.status === 'below_benchmark'
                    ? 'Below Official Benchmark'
                    : 'Benchmark Unavailable'}
                </span>
              </div>

              {workerComp.hasRecords ? (
                <div className="stack-sm">
                  <p className="small-text" style={{ margin: 0 }}>
                    {workerComp.comparison?.explanation}
                  </p>

                  <div className="summary-grid" style={{ marginTop: '0.5rem' }}>
                    <div className="summary-tile">
                      <span>Your Avg Daily</span>
                      <strong>₹{workerComp.averageWagePerDay}</strong>
                    </div>
                    <div className="summary-tile">
                      <span>Official Benchmark</span>
                      <strong>₹{workerComp.comparison?.benchmark?.dailyWageRate}</strong>
                    </div>
                    <div className="summary-tile">
                      <span>Difference / Day</span>
                      <strong
                        style={{
                          color:
                            workerComp.comparison?.workerComparison?.differencePerDay >= 0
                              ? '#15803d'
                              : '#b91c1c',
                        }}
                      >
                        {workerComp.comparison?.workerComparison?.differencePerDay >= 0
                          ? `+₹${workerComp.comparison?.workerComparison?.differencePerDay}`
                          : `-₹${Math.abs(
                              workerComp.comparison?.workerComparison?.differencePerDay
                            )}`}
                      </strong>
                    </div>
                  </div>

                  <p className="muted small-text" style={{ fontStyle: 'italic', marginTop: '0.4rem' }}>
                    Source: {workerComp.comparison?.benchmark?.officialSource} •{' '}
                    {workerComp.comparison?.benchmark?.gazetteNotificationNumber}
                  </p>
                </div>
              ) : (
                <p className="muted small-text">{workerComp.message}</p>
              )}
            </div>
          )}
        </section>

        {/* Interactive Benchmark Calculator */}
        <section className="card stack">
          <h2>Benchmark Wage Calculator</h2>
          <p className="muted small-text">
            Test any promised daily wage against the official Gazette rate for your state and skill
            tier.
          </p>

          <form onSubmit={handleCalculate} className="stack-sm">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <label className="field">
                <span>Promised Wage (₹)</span>
                <input
                  type="number"
                  min="1"
                  required
                  value={calcPromised}
                  onChange={(e) => setCalcPromised(e.target.value)}
                />
              </label>

              <label className="field">
                <span>Hours Worked</span>
                <input
                  type="number"
                  min="1"
                  max="24"
                  required
                  value={calcHours}
                  onChange={(e) => setCalcHours(e.target.value)}
                />
              </label>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <label className="field">
                <span>State / Sphere</span>
                <select value={calcState} onChange={(e) => setCalcState(e.target.value)}>
                  <option value="Central Sphere">Central Sphere (GoI)</option>
                  <option value="Tamil Nadu">Tamil Nadu</option>
                  <option value="Delhi">Delhi</option>
                  <option value="Maharashtra">Maharashtra</option>
                  <option value="Karnataka">Karnataka</option>
                </select>
              </label>

              <label className="field">
                <span>Skill Level</span>
                <select value={calcSkill} onChange={(e) => setCalcSkill(e.target.value)}>
                  <option value="unskilled">Unskilled</option>
                  <option value="semi-skilled">Semi-skilled</option>
                  <option value="skilled">Skilled</option>
                  <option value="highly-skilled">Highly Skilled</option>
                </select>
              </label>
            </div>

            <button type="submit" className="btn-primary" disabled={calcLoading}>
              {calcLoading ? 'Evaluating...' : 'Compare Against Official Benchmark'}
            </button>
          </form>

          {/* Calculator Result Box */}
          {calcResult && (
            <div
              style={{
                marginTop: '0.75rem',
                padding: '0.85rem',
                borderRadius: '8px',
                border: '1px solid var(--border)',
                background:
                  calcResult.status === 'at_or_above_benchmark'
                    ? '#f0fdf4'
                    : calcResult.status === 'below_benchmark'
                    ? '#fffbeb'
                    : '#f8fafc',
              }}
            >
              <div className="row-between" style={{ marginBottom: '0.4rem' }}>
                <span style={{ fontWeight: 700 }}>
                  {calcResult.status === 'at_or_above_benchmark'
                    ? '✓ Meets or Exceeds Benchmark'
                    : calcResult.status === 'below_benchmark'
                    ? '⚠️ Wage Is Below Official Benchmark'
                    : 'Benchmark Unavailable'}
                </span>
                <span className="small-text muted">
                  {calcResult.workerComparison?.percentageOfBenchmark}% of statutory benchmark
                </span>
              </div>
              <p className="small-text" style={{ margin: '0 0 0.5rem' }}>
                {calcResult.explanation}
              </p>
              <p className="small-text muted" style={{ margin: 0, fontStyle: 'italic' }}>
                {calcResult.disclaimer}
              </p>
            </div>
          )}
        </section>

        {/* Directory of Verified Gazette Rates */}
        <section className="card stack">
          <h2>Verified Official Minimum Wage Rates Directory</h2>
          <p className="muted small-text">
            Official government gazette rates currently in force for building & construction.
          </p>

          {loading && <p className="muted">Loading official benchmarks...</p>}
          {error && <p className="error-banner">{error}</p>}

          <div className="stack-sm">
            {benchmarks.map((bm) => (
              <div
                key={bm._id}
                style={{
                  border: '1px solid var(--border)',
                  borderRadius: '8px',
                  padding: '0.85rem',
                  background: 'var(--surface)',
                }}
              >
                <div className="row-between">
                  <div>
                    <strong style={{ fontSize: '1rem' }}>{bm.state}</strong>
                    <span className="muted small-text" style={{ marginLeft: '0.5rem' }}>
                      ({bm.zone})
                    </span>
                  </div>
                  <strong style={{ color: 'var(--primary)', fontSize: '1.1rem' }}>
                    ₹{bm.dailyWageRate}/day
                  </strong>
                </div>

                <div className="row-between small-text muted" style={{ marginTop: '0.25rem' }}>
                  <span style={{ textTransform: 'capitalize' }}>
                    Skill: <strong>{bm.skillLevel}</strong> • Category: {bm.employmentCategory}
                  </span>
                  <span>Effective: {bm.effectiveDate}</span>
                </div>

                <div
                  className="small-text muted"
                  style={{
                    marginTop: '0.35rem',
                    paddingTop: '0.35rem',
                    borderTop: '1px solid #f1f5f9',
                  }}
                >
                  <p style={{ margin: 0 }}>
                    Authority: {bm.officialSource} ({bm.gazetteNotificationNumber})
                  </p>
                  {bm.sourceUrl && (
                    <a
                      href={bm.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ color: 'var(--primary)', textDecoration: 'underline' }}
                    >
                      Official Source Link ↗
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
