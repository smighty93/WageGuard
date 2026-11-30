import { useState } from 'react';
import { useAuth } from '../context/useAuth';

export default function Profile() {
  const { user, updateProfile, changePin, logout } = useAuth();

  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    state: user?.state || '',
    skillLevel: user?.skillLevel || 'unskilled',
    preferredLanguage: user?.preferredLanguage || 'en',
    employmentCategory: user?.employmentCategory || 'Construction / Building Operations',
  });
  const [profileMsg, setProfileMsg] = useState('');
  const [profileErr, setProfileErr] = useState('');
  const [profileSubmitting, setProfileSubmitting] = useState(false);

  const [pinForm, setPinForm] = useState({
    oldPin: '',
    newPin: '',
    confirmPin: '',
  });
  const [pinMsg, setPinMsg] = useState('');
  const [pinErr, setPinErr] = useState('');
  const [pinSubmitting, setPinSubmitting] = useState(false);

  async function handleProfileSubmit(e) {
    e.preventDefault();
    setProfileMsg('');
    setProfileErr('');
    setProfileSubmitting(true);

    try {
      await updateProfile(profileForm);
      setProfileMsg('Profile updated successfully!');
    } catch (err) {
      setProfileErr(err.message);
    } finally {
      setProfileSubmitting(false);
    }
  }

  async function handlePinSubmit(e) {
    e.preventDefault();
    setPinMsg('');
    setPinErr('');

    if (pinForm.newPin !== pinForm.confirmPin) {
      setPinErr('New PIN and Confirm PIN do not match.');
      return;
    }

    if (!/^\d{4}$/.test(pinForm.newPin)) {
      setPinErr('New PIN must be exactly 4 digits.');
      return;
    }

    setPinSubmitting(true);
    try {
      await changePin({
        oldPin: pinForm.oldPin,
        newPin: pinForm.newPin,
      });
      setPinMsg('PIN changed successfully!');
      setPinForm({ oldPin: '', newPin: '', confirmPin: '' });
    } catch (err) {
      setPinErr(err.message);
    } finally {
      setPinSubmitting(false);
    }
  }

  return (
    <main className="page-container">
      <div className="stack">
        {/* Profile Details Card */}
        <section className="card stack">
          <div className="row-between">
            <div>
              <h1 style={{ marginBottom: '0.15rem' }}>Worker Profile</h1>
              <p className="muted small-text">
                Manage your WageGuard account information, trade settings, and security.
              </p>
            </div>
            <button type="button" className="btn-secondary btn-sm" onClick={logout}>
              Log Out
            </button>
          </div>

          <dl className="profile-list">
            <div>
              <dt>Registered Phone</dt>
              <dd>{user.phone}</dd>
            </div>
            <div>
              <dt>Worker Name</dt>
              <dd>{user.name}</dd>
            </div>
            <div>
              <dt>Current State</dt>
              <dd>{user.state || 'Not specified'}</dd>
            </div>
            <div>
              <dt>Skill Tier</dt>
              <dd style={{ textTransform: 'capitalize' }}>{user.skillLevel || 'unskilled'}</dd>
            </div>
            <div>
              <dt>Trade Category</dt>
              <dd>{user.employmentCategory || 'Construction'}</dd>
            </div>
            <div>
              <dt>Language</dt>
              <dd>
                {user.preferredLanguage === 'ta'
                  ? 'Tamil'
                  : user.preferredLanguage === 'hi'
                  ? 'Hindi'
                  : 'English'}
              </dd>
            </div>
          </dl>
        </section>

        {/* Update Profile Form */}
        <section className="card stack">
          <h2>Update Profile & Trade Details</h2>
          {profileMsg && <p className="success-banner">{profileMsg}</p>}
          {profileErr && <p className="error-banner">{profileErr}</p>}

          <form onSubmit={handleProfileSubmit} className="stack-sm">
            <label className="field">
              <span>Full Name</span>
              <input
                type="text"
                required
                value={profileForm.name}
                onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
              />
            </label>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <label className="field">
                <span>State</span>
                <select
                  value={profileForm.state}
                  onChange={(e) => setProfileForm({ ...profileForm, state: e.target.value })}
                >
                  <option value="">Select State</option>
                  <option value="Tamil Nadu">Tamil Nadu</option>
                  <option value="Delhi">Delhi</option>
                  <option value="Maharashtra">Maharashtra</option>
                  <option value="Karnataka">Karnataka</option>
                  <option value="Central Sphere">Central Sphere</option>
                </select>
              </label>

              <label className="field">
                <span>Skill Level</span>
                <select
                  value={profileForm.skillLevel}
                  onChange={(e) => setProfileForm({ ...profileForm, skillLevel: e.target.value })}
                >
                  <option value="unskilled">Unskilled</option>
                  <option value="semi-skilled">Semi-skilled</option>
                  <option value="skilled">Skilled</option>
                  <option value="highly-skilled">Highly Skilled</option>
                </select>
              </label>
            </div>

            <label className="field">
              <span>Employment Category</span>
              <input
                type="text"
                value={profileForm.employmentCategory}
                onChange={(e) =>
                  setProfileForm({ ...profileForm, employmentCategory: e.target.value })
                }
              />
            </label>

            <label className="field">
              <span>Preferred Language</span>
              <select
                value={profileForm.preferredLanguage}
                onChange={(e) =>
                  setProfileForm({ ...profileForm, preferredLanguage: e.target.value })
                }
              >
                <option value="en">English</option>
                <option value="ta">Tamil (தமிழ்)</option>
                <option value="hi">Hindi (हिंदी)</option>
              </select>
            </label>

            <button type="submit" className="btn-primary" disabled={profileSubmitting}>
              {profileSubmitting ? 'Saving Profile...' : 'Save Profile Changes'}
            </button>
          </form>
        </section>

        {/* Change PIN Form */}
        <section className="card stack">
          <h2>Change 4-Digit Security PIN</h2>
          <p className="muted small-text">
            Your 4-digit PIN is used to sign in to your WageGuard ledger.
          </p>

          {pinMsg && <p className="success-banner">{pinMsg}</p>}
          {pinErr && <p className="error-banner">{pinErr}</p>}

          <form onSubmit={handlePinSubmit} className="stack-sm">
            <label className="field">
              <span>Current 4-Digit PIN</span>
              <input
                type="password"
                inputMode="numeric"
                maxLength={4}
                required
                value={pinForm.oldPin}
                onChange={(e) =>
                  setPinForm({ ...pinForm, oldPin: e.target.value.replace(/\D/g, '').slice(0, 4) })
                }
              />
            </label>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <label className="field">
                <span>New 4-Digit PIN</span>
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={4}
                  required
                  value={pinForm.newPin}
                  onChange={(e) =>
                    setPinForm({
                      ...pinForm,
                      newPin: e.target.value.replace(/\D/g, '').slice(0, 4),
                    })
                  }
                />
              </label>

              <label className="field">
                <span>Confirm New PIN</span>
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={4}
                  required
                  value={pinForm.confirmPin}
                  onChange={(e) =>
                    setPinForm({
                      ...pinForm,
                      confirmPin: e.target.value.replace(/\D/g, '').slice(0, 4),
                    })
                  }
                />
              </label>
            </div>

            <button type="submit" className="btn-secondary" disabled={pinSubmitting}>
              {pinSubmitting ? 'Updating PIN...' : 'Update Security PIN'}
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}
