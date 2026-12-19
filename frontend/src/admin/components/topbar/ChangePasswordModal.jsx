import { useState } from 'react';
import { api } from '../../../services/api.js';
import { passwordRules } from '../../../config/brand.js';
import Modal from './Modal.jsx';
import PasswordField from './PasswordField.jsx';
import { CheckIcon } from './icons.jsx';

export default function ChangePasswordModal({ onClose }) {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState('');
  const [saving, setSaving] = useState(false);

  const allRulesMet = passwordRules.every((r) => r.test(next));
  const matches = next !== '' && next === confirm;
  const canSubmit = current !== '' && allRulesMet && matches && !saving && !done;

  async function onSubmit(e) {
    e.preventDefault();
    if (!canSubmit) return;
    setError('');
    setSaving(true);
    try {
      const d = await api.changePassword(current, next, confirm);
      setDone(d.message);
      setTimeout(onClose, 1600);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal title="Change password" titleId="cp-title" onClose={onClose}>
      <form onSubmit={onSubmit} noValidate>
        {error && <div className="tb-alert" role="alert">{error}</div>}
        {done && <div className="tb-alert tb-alert--ok" role="status">{done}</div>}

        <PasswordField id="cp-current" label="Current password" value={current} onChange={setCurrent} autoComplete="current-password" />
        <PasswordField id="cp-new" label="New password" value={next} onChange={setNext} autoComplete="new-password" />

        <ul className="tb-rules" aria-label="Password rules">
          {passwordRules.map((r) => (
            <li key={r.key} className={r.test(next) ? 'is-ok' : ''}>
              <span className="tb-rule-ico">{r.test(next) && <CheckIcon />}</span>
              {r.label}
            </li>
          ))}
        </ul>

        <PasswordField
          id="cp-confirm"
          label="Confirm new password"
          value={confirm}
          onChange={setConfirm}
          autoComplete="new-password"
          invalid={confirm !== '' && !matches}
        />
        {confirm !== '' && !matches && <p className="tb-hint">Passwords do not match.</p>}

        <div className="tb-modal-actions">
          <button type="button" className="tb-btn tb-btn--ghost" onClick={onClose}>Cancel</button>
          <button type="submit" className="tb-btn" disabled={!canSubmit}>
            {saving ? 'Saving…' : 'Change password'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
