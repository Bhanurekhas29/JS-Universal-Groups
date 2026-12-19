// Label + control + inline error / hint. The control is passed as children and should use className "ac-input".
export function Field({ id, label, required, optional, error, hint, counter, children, className = '' }) {
  return (
    <div className={`ac-field${error ? ' has-error' : ''} ${className}`}>
      <div className="ac-label-row">
        <label htmlFor={id}>
          {label}
          {required && <span className="ac-req" aria-hidden="true"> *</span>}
          {optional && <span className="ac-opt"> (optional)</span>}
        </label>
        {counter}
      </div>
      {children}
      {error ? <p className="ac-error" role="alert">{error}</p> : hint ? <p className="ac-hint">{hint}</p> : null}
    </div>
  );
}

// Live character counter. good = [min, max] range shown in green.
export function Counter({ value, max, good }) {
  const n = value.length;
  const cls = n > max ? 'is-over' : good && n >= good[0] && n <= good[1] ? 'is-good' : '';
  return <span className={`ac-counter ${cls}`}>{n}/{max}</span>;
}

export function PageHeader({ title, description, actions }) {
  return (
    <div className="ac-pagehead">
      <div>
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </div>
      {actions}
    </div>
  );
}

// Shown while a page loads and when loading fails
export function LoadState({ loading, error, onRetry, children }) {
  if (loading) return <div className="ac-state" role="status"><span className="ac-spin" aria-hidden="true" /> Loading…</div>;
  if (error) {
    return (
      <div className="ac-state ac-state--error" role="alert">
        <p>{error}</p>
        {onRetry && <button type="button" className="tb-btn tb-btn--ghost ac-btn-auto" onClick={onRetry}>Try again</button>}
      </div>
    );
  }
  return children;
}
