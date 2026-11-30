import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

export default function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();

  if (!user) return null;

  const currentPath = location.pathname;

  const navLinks = [
    { to: '/', label: 'Ledger' },
    { to: '/benchmarks', label: 'Benchmarks' },
    { to: '/insights', label: 'Insights' },
    { to: '/contractors', label: 'Contractors' },
    { to: '/rights', label: 'Labour Rights' },
    { to: '/profile', label: 'Profile' },
  ];

  return (
    <>
      <header className="app-header">
        <div className="app-header-inner">
          <Link to="/" className="logo-brand">
            <span>WageGuard</span>
            <span className="logo-badge">Worker Shield</span>
          </Link>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <span className="muted small-text" style={{ fontWeight: 600 }}>
              {user.name}
            </span>
            <button
              type="button"
              className="btn-secondary btn-sm"
              onClick={logout}
              title="Log out"
            >
              Logout
            </button>
          </div>
        </div>

        <nav className="nav-tabs" style={{ maxWidth: '680px', margin: '0.5rem auto 0' }}>
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={`nav-tab-item ${currentPath === link.to ? 'active' : ''}`}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </header>

      {/* Bottom Navigation for Mobile */}
      <nav className="bottom-nav" aria-label="Mobile Navigation">
        <Link
          to="/"
          className={`bottom-nav-item ${currentPath === '/' ? 'active' : ''}`}
        >
          <span className="bottom-nav-icon">📋</span>
          <span>Ledger</span>
        </Link>
        <Link
          to="/log-work"
          className={`bottom-nav-item ${currentPath === '/log-work' ? 'active' : ''}`}
        >
          <span className="bottom-nav-icon">➕</span>
          <span>Log Work</span>
        </Link>
        <Link
          to="/benchmarks"
          className={`bottom-nav-item ${currentPath === '/benchmarks' ? 'active' : ''}`}
        >
          <span className="bottom-nav-icon">⚖️</span>
          <span>Benchmark</span>
        </Link>
        <Link
          to="/insights"
          className={`bottom-nav-item ${currentPath === '/insights' ? 'active' : ''}`}
        >
          <span className="bottom-nav-icon">📊</span>
          <span>Insights</span>
        </Link>
        <Link
          to="/contractors"
          className={`bottom-nav-item ${currentPath === '/contractors' ? 'active' : ''}`}
        >
          <span className="bottom-nav-icon">👷</span>
          <span>Contractors</span>
        </Link>
        <Link
          to="/rights"
          className={`bottom-nav-item ${currentPath === '/rights' ? 'active' : ''}`}
        >
          <span className="bottom-nav-icon">📜</span>
          <span>Rights</span>
        </Link>
      </nav>
    </>
  );
}
