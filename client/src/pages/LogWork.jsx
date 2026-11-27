import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import NumberPad from '../components/NumberPad';
import { createWorkLog } from '../services/api';

function getTodayIsoDate() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export default function LogWork() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [date, setDate] = useState(getTodayIsoDate);
  const [hours, setHours] = useState('8');
  const [promised, setPromised] = useState('');
  const [received, setReceived] = useState('');
  const [contractorName, setContractorName] = useState('');
  const [site, setSite] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const numericHours = Number(hours);
  const hoursValid = hours !== '' && Number.isFinite(numericHours) && numericHours > 0 && numericHours <= 24;
  const promisedAmount = promised === '' ? 0 : Number.parseInt(promised, 10);
  const receivedAmount = received === '' ? 0 : Number.parseInt(received, 10);
  const previewShortfall = Math.max(promisedAmount - receivedAmount, 0);

  function goBack() {
    setError('');
    if (step === 0) {
      navigate('/');
      return;
    }
    setStep((prev) => prev - 1);
  }

  function goNext() {
    setError('');
    if (step === 0 && !hoursValid) {
      setError('Enter hours between 0.1 and 24.');
      return;
    }
    if (step === 1 && promised === '') {
      setError('Enter the promised amount in rupees.');
      return;
    }
    if (step === 2 && received === '') {
      setReceived('0');
    }
    setStep((prev) => prev + 1);
  }

  async function handleSave(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      await createWorkLog({
        date,
        hours: numericHours,
        promisedAmount,
        receivedAmount,
        contractorName,
        site,
      });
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
        <div className="row-between">
          <button type="button" className="btn-secondary" onClick={goBack}>
            {step === 0 ? 'Cancel' : 'Back'}
          </button>
          <span className="step-indicator">Step {step + 1} of 4</span>
        </div>

        {error && (
          <p className="error-banner" role="alert">
            {error}
          </p>
        )}

        {step === 0 && (
          <div className="stack">
            <div>
              <h1>Hours Worked</h1>
              <p className="muted">Choose the date and enter hours worked.</p>
            </div>

            <label className="field">
              <span>Work Date</span>
              <input
                type="date"
                value={date}
                max={getTodayIsoDate()}
                onChange={(e) => setDate(e.target.value)}
              />
            </label>

            <NumberPad
              value={hours}
              onChange={setHours}
              allowDecimal
              maxLength={4}
              unitSuffix=" hrs"
            />

            <button
              type="button"
              className="btn-primary"
              disabled={!hoursValid}
              onClick={goNext}
            >
              Next: Promised Pay
            </button>
          </div>
        )}

        {step === 1 && (
          <div className="stack">
            <div>
              <h1>Promised Amount</h1>
              <p className="muted">Enter total pay promised for {date} (whole ₹).</p>
            </div>

            <NumberPad value={promised} onChange={setPromised} maxLength={6} unitPrefix="₹" />

            <button
              type="button"
              className="btn-primary"
              disabled={promised === ''}
              onClick={goNext}
            >
              Next: Received Pay
            </button>
          </div>
        )}

        {step === 2 && (
          <div className="stack">
            <div>
              <h1>Amount Received</h1>
              <p className="muted">Enter how much was actually paid so far (whole ₹).</p>
            </div>

            <NumberPad value={received} onChange={setReceived} maxLength={6} unitPrefix="₹" />

            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                setReceived('0');
                setStep(3);
              }}
            >
              ₹0 (Not Paid Yet)
            </button>

            <button type="button" className="btn-primary" onClick={goNext}>
              Next: Review & Save
            </button>
          </div>
        )}

        {step === 3 && (
          <form onSubmit={handleSave} className="stack">
            <div>
              <h1>Confirm Workday</h1>
              <p className="muted">Preview only — final shortfall is calculated on the server.</p>
            </div>

            <dl className="profile-list">
              <div>
                <dt>Date</dt>
                <dd>{date}</dd>
              </div>
              <div>
                <dt>Hours</dt>
                <dd>{numericHours} hrs</dd>
              </div>
              <div>
                <dt>Promised</dt>
                <dd>₹{promisedAmount}</dd>
              </div>
              <div>
                <dt>Received</dt>
                <dd>₹{receivedAmount}</dd>
              </div>
              <div>
                <dt>Shortfall Preview</dt>
                <dd>₹{previewShortfall}</dd>
              </div>
              <div>
                <dt>Status Preview</dt>
                <dd>
                  {receivedAmount === 0
                    ? 'Unpaid'
                    : receivedAmount < promisedAmount
                      ? 'Partial'
                      : 'Paid'}
                </dd>
              </div>
            </dl>

            <label className="field">
              <span>Contractor / Employer (optional)</span>
              <input
                type="text"
                placeholder="e.g. Kumar"
                value={contractorName}
                onChange={(e) => setContractorName(e.target.value)}
              />
            </label>

            <label className="field">
              <span>Work Site (optional)</span>
              <input
                type="text"
                placeholder="e.g. Anna Nagar site"
                value={site}
                onChange={(e) => setSite(e.target.value)}
              />
            </label>

            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? 'Saving...' : 'Save Workday'}
            </button>
          </form>
        )}
      </section>
    </main>
  );
}
