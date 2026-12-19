import { useState } from 'react';
import { EyeIcon } from './icons.jsx';

// Labelled password input with a show/hide toggle
export default function PasswordField({ id, label, value, onChange, autoComplete, invalid }) {
  const [show, setShow] = useState(false);
  return (
    <div className="tb-field">
      <label htmlFor={id}>{label}</label>
      <div className="tb-pw">
        <input
          id={id}
          type={show ? 'text' : 'password'}
          value={value}
          autoComplete={autoComplete}
          aria-invalid={invalid || undefined}
          onChange={(e) => onChange(e.target.value)}
        />
        <button type="button" className="tb-eye" aria-label={show ? `Hide ${label}` : `Show ${label}`} onClick={() => setShow((s) => !s)}>
          <EyeIcon open={show} />
        </button>
      </div>
    </div>
  );
}
