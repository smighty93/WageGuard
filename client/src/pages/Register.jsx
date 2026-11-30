import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

export default function Register() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    phone: '',
    pin: '',
    state: 'Tamil Nadu',
    skillLevel: 'unskilled',
    preferredLanguage: 'en',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (user) {
    return <Navigate to="/" replace />;
  }

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      await register(form);
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="page-container">
      <section className="card">
        <h1>Create Account</h1>
        <p className="muted">Set up your WageGuard digital ledger with a 4-digit PIN.</p>

        {error && (
          <p className="error-banner" role="alert">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="stack">
          <label className="field">
            <span>Full Name</span>
            <input
              type="text"
              autoComplete="name"
              placeholder="e.g. Ramesh Kumar"
              value={form.name}
              onChange={(e) => updateField('name', e.target.value)}
              required
            />
          </label>

          <label className="field">
            <span>Phone Number</span>
            <input
              type="tel"
              inputMode="numeric"
              autoComplete="tel"
              placeholder="10-digit mobile number"
              value={form.phone}
              onChange={(e) => updateField('phone', e.target.value)}
              required
            />
          </label>

          <label className="field">
            <span>4-Digit Security PIN</span>
            <input
              type="password"
              inputMode="numeric"
              maxLength={4}
              pattern="\d{4}"
              autoComplete="new-password"
              placeholder="Choose 4 digits"
              value={form.pin}
              onChange={(e) =>
                updateField('pin', e.target.value.replace(/\D/g, '').slice(0, 4))
              }
              required
            />
          </label>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <label className="field">
              <span>State</span>
              <select
                value={form.state}
                onChange={(e) => updateField('state', e.target.value)}
              >
                <option value="Tamil Nadu">Tamil Nadu</option>
                <option value="Delhi">Delhi</option>
                <option value="Maharashtra">Maharashtra</option>
                <option value="Karnataka">Karnataka</option>
                <option value="Central Sphere">Central Sphere</option>
              </select>
            </label>

            <label className="field">
              <span>Skill Tier</span>
              <select
                value={form.skillLevel}
                onChange={(e) => updateField('skillLevel', e.target.value)}
              >
                <option value="unskilled">Unskilled</option>
                <option value="semi-skilled">Semi-skilled</option>
                <option value="skilled">Skilled</option>
                <option value="highly-skilled">Highly Skilled</option>
              </select>
            </label>
          </div>

          <label className="field">
            <span>Preferred Language</span>
            <select
              value={form.preferredLanguage}
              onChange={(e) => updateField('preferredLanguage', e.target.value)}
            >
              <option value="en">English</option>
              <option value="ta">Tamil (தமிழ்)</option>
              <option value="hi">Hindi (हिंदी)</option>
            </select>
          </label>

          <button type="submit" className="btn-primary" disabled={submitting}>
            {submitting ? 'Creating account...' : 'Register'}
          </button>
        </form>

        <p className="switch-link">
          Already registered? <Link to="/login">Sign in</Link>
        </p>
      </section>
    </main>
  );
}
