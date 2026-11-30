export default function WageChart({ summary, monthlyTrends = [] }) {
  const {
    totalReceived = 0,
    totalShortfall = 0,
    paidCount = 0,
    partialCount = 0,
    unpaidCount = 0,
    count = 0,
  } = summary || {};

  // Distribution percentages
  const paidPct = count > 0 ? Math.round((paidCount / count) * 100) : 0;
  const partialPct = count > 0 ? Math.round((partialCount / count) * 100) : 0;
  const unpaidPct = count > 0 ? 100 - paidPct - partialPct : 0;

  // Recent 6 months for chart
  const recentTrends = monthlyTrends.slice(-6);
  const maxMonthlyVal = Math.max(
    ...recentTrends.map((t) => Math.max(t.promised || 0, (t.received || 0) + (t.shortfall || 0))),
    1000
  );

  return (
    <div className="stack" style={{ gap: '1rem' }}>
      {/* Payment Distribution Progress Bar */}
      <div>
        <div className="row-between" style={{ marginBottom: '0.25rem' }}>
          <span className="small-text" style={{ fontWeight: 600 }}>Payment Status Distribution</span>
          <span className="small-text muted">{count} total workdays</span>
        </div>

        <div className="progress-bar-container" title={`Paid: ${paidPct}%, Partial: ${partialPct}%, Unpaid: ${unpaidPct}%`}>
          {paidPct > 0 && <div className="progress-segment-paid" style={{ width: `${paidPct}%` }} />}
          {partialPct > 0 && <div className="progress-segment-partial" style={{ width: `${partialPct}%` }} />}
          {unpaidPct > 0 && <div className="progress-segment-unpaid" style={{ width: `${unpaidPct}%` }} />}
        </div>

        <div className="row-between small-text muted" style={{ marginTop: '0.35rem' }}>
          <span><strong style={{ color: '#15803d' }}>●</strong> Paid ({paidCount})</span>
          <span><strong style={{ color: '#854d0e' }}>●</strong> Partial ({partialCount})</span>
          <span><strong style={{ color: '#b91c1c' }}>●</strong> Unpaid ({unpaidCount})</span>
        </div>
      </div>

      {/* Monthly Wage Trend Bars (if data exists) */}
      {recentTrends.length > 0 && (
        <div style={{ marginTop: '0.5rem' }}>
          <div className="row-between" style={{ marginBottom: '0.5rem' }}>
            <span className="small-text" style={{ fontWeight: 600 }}>Monthly Wage & Shortfall Trend</span>
            <span className="small-text muted">Last {recentTrends.length} months</span>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'flex-end',
              gap: '0.75rem',
              height: '140px',
              padding: '0.5rem 0',
              borderBottom: '1px solid var(--border)',
            }}
          >
            {recentTrends.map((t) => {
              const receivedHeight = Math.max(4, Math.round(((t.received || 0) / maxMonthlyVal) * 110));
              const shortfallHeight = Math.max(0, Math.round(((t.shortfall || 0) / maxMonthlyVal) * 110));

              return (
                <div
                  key={t.month}
                  style={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '0.25rem',
                    height: '100%',
                    justifyContent: 'flex-end',
                  }}
                >
                  <div style={{ display: 'flex', gap: '3px', alignItems: 'flex-end', width: '100%', justifyContent: 'center' }}>
                    {/* Received Bar */}
                    <div
                      style={{
                        width: '45%',
                        height: `${receivedHeight}px`,
                        backgroundColor: '#22c55e',
                        borderRadius: '4px 4px 0 0',
                        minWidth: '12px',
                      }}
                      title={`${t.month}: Received ₹${t.received}`}
                    />
                    {/* Shortfall Bar */}
                    {shortfallHeight > 0 && (
                      <div
                        style={{
                          width: '45%',
                          height: `${shortfallHeight}px`,
                          backgroundColor: '#ef4444',
                          borderRadius: '4px 4px 0 0',
                          minWidth: '12px',
                        }}
                        title={`${t.month}: Shortfall ₹${t.shortfall}`}
                      />
                    )}
                  </div>
                  <span style={{ fontSize: '0.7rem', color: 'var(--muted)', whiteSpace: 'nowrap' }}>
                    {t.month.slice(5)}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="row-between small-text muted" style={{ marginTop: '0.35rem', justifyContent: 'center', gap: '1.5rem' }}>
            <span><strong style={{ color: '#22c55e' }}>■</strong> Received (₹{totalReceived})</span>
            <span><strong style={{ color: '#ef4444' }}>■</strong> Shortfall (₹{totalShortfall})</span>
          </div>
        </div>
      )}
    </div>
  );
}
