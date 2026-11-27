export default function NumberPad({
  value,
  onChange,
  allowDecimal = false,
  maxLength = 6,
  unitPrefix = '',
  unitSuffix = '',
}) {
  function handleDigit(digit) {
    if (value.length >= maxLength) return;
    if (value === '0') {
      onChange(digit);
      return;
    }
    onChange(value + digit);
  }

  function handleDecimal() {
    if (!allowDecimal || value.includes('.') || value.length >= maxLength) return;
    onChange(value === '' ? '0.' : `${value}.`);
  }

  function handleBackspace() {
    if (!value) return;
    onChange(value.slice(0, -1));
  }

  function handleClear() {
    onChange('');
  }

  const displayText = `${unitPrefix}${value || '0'}${unitSuffix}`;

  return (
    <div className="stack">
      <div className="numpad-display" aria-live="polite">
        {displayText}
      </div>

      <div className="numpad-grid">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
          <button
            key={digit}
            type="button"
            className="numpad-key"
            onClick={() => handleDigit(digit)}
          >
            {digit}
          </button>
        ))}

        {allowDecimal ? (
          <button type="button" className="numpad-key" onClick={handleDecimal}>
            .
          </button>
        ) : (
          <button type="button" className="numpad-key numpad-action" onClick={handleClear}>
            Clear
          </button>
        )}

        <button type="button" className="numpad-key" onClick={() => handleDigit('0')}>
          0
        </button>

        <button
          type="button"
          className="numpad-key numpad-action"
          onClick={handleBackspace}
          aria-label="Backspace"
        >
          ⌫
        </button>
      </div>

      {allowDecimal && (
        <button type="button" className="btn-secondary" onClick={handleClear}>
          Clear
        </button>
      )}
    </div>
  );
}
