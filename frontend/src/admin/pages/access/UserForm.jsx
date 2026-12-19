import { useEffect, useRef, useState } from 'react';
import { api } from '../../../services/api.js';
import { passwordRules, passwordRuleError } from '../../../config/brand.js';
import Sheet from '../../components/ui/Sheet.jsx';
import { Field } from '../../components/ui/Field.jsx';
import PasswordField from '../../components/topbar/PasswordField.jsx';
import { CheckIcon } from '../../components/topbar/icons.jsx';
import { useToast } from '../../ToastContext.jsx';
import PermissionsTable from './PermissionsTable.jsx';

const EMPTY = { full_name: '', username: '', email: '', mobile: '', password: '', confirm_password: '', role: 'Custom', status: 'active' };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Add / Edit user. userId = null for a new user.
export default function UserForm({ userId, isYou, onClose, onSaved }) {
  const toast = useToast();
  const [form, setForm] = useState(EMPTY);
  const [perms, setPerms] = useState({});
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(!!userId);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);
  const editing = !!userId;
  // Live availability check for username and email: { state: 'checking' | 'ok' | 'bad', msg }
  const [avail, setAvail] = useState({});
  const saved = useRef({ username: '', email: '' }); // values already stored for this user (always allowed)

  useEffect(() => {
    if (!userId) return;
    let active = true;
    api.user(userId)
      .then((d) => {
        if (!active) return;
        const u = d.user;
        saved.current = { username: u.username, email: u.email || '' };
        setForm({ ...EMPTY, full_name: u.full_name, username: u.username, email: u.email || '', mobile: u.mobile || '', role: u.role, status: u.status });
        setPerms(d.permissions || {});
      })
      .catch((e) => active && setLoadError(e.message))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [userId]);

  const set = (k) => (v) => {
    setForm((f) => ({ ...f, [k]: v }));
    setErrors((e) => (e[k] ? { ...e, [k]: undefined } : e));
  };
  useEffect(() => {
    const t = setTimeout(() => runCheck('username'), 450);
    return () => clearTimeout(t);
  }, [form.username]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const t = setTimeout(() => runCheck('email'), 450);
    return () => clearTimeout(t);
  }, [form.email]); // eslint-disable-line react-hooks/exhaustive-deps

  function runCheck(field) {
    const value = form[field].trim();
    if (!value || (editing && value === saved.current[field])) { setAvail((a) => ({ ...a, [field]: undefined })); return; }
    setAvail((a) => ({ ...a, [field]: { state: 'checking', value } }));
    api.checkUser(field, value, userId)
      .then((d) => setAvail((a) => (a[field]?.value === value ? { ...a, [field]: { state: d.available ? 'ok' : 'bad', msg: d.message, value } } : a)))
      .catch(() => setAvail((a) => (a[field]?.value === value ? { ...a, [field]: undefined } : a)));
  }
  const availHint = (k) => {
    const a = avail[k];
    if (!a || errors[k]) return undefined;
    if (a.state === 'checking') return <span className="uf-avail uf-avail--checking" role="status">Checking…</span>;
    return <span className={`uf-avail uf-avail--${a.state}`} role="status">{a.state === 'ok' ? '✓ ' : '✕ '}{a.msg}</span>;
  };

  const input = (k) => ({ value: form[k], onChange: (e) => set(k)(e.target.value) });

  function validate() {
    const e = {};
    if (!form.full_name.trim()) e.full_name = 'Full name is required.';
    if (!form.username.trim()) e.username = 'Username is required.';
    else if (!/^[A-Za-z0-9._-]{3,50}$/.test(form.username.trim())) e.username = 'Use 3 to 50 letters, numbers, dots, dashes or underscores.';
    if (!form.email.trim()) e.email = 'Email is required.';
    else if (!EMAIL_RE.test(form.email.trim())) e.email = 'Enter a valid email address.';
    if (form.mobile.trim()) {
      const digits = form.mobile.replace(/[\s().+-]/g, '');
      if (!/^\d{10,15}$/.test(digits)) e.mobile = 'Mobile number must have 10 to 15 digits (for example +91 98765 43210).';
    }
    if (!editing || form.password || form.confirm_password) {
      if (!form.password) e.password = 'Password is required.';
      else {
        const rule = passwordRuleError(form.password);
        if (rule) e.password = rule;
      }
      if (!form.confirm_password) e.confirm_password = 'Please confirm the password.';
      else if (form.password !== form.confirm_password) e.confirm_password = 'Passwords do not match.';
    }
    return e;
  }

  async function onSubmit(ev) {
    ev.preventDefault();
    const e = validate();
    if (!e.username && avail.username?.state === 'bad') e.username = avail.username.msg;
    if (!e.email && avail.email?.state === 'bad') e.email = avail.email.msg;
    setErrors(e);
    if (Object.keys(e).length) {
      document.getElementById(`uf-${Object.keys(e)[0]}`)?.focus();
      return;
    }
    setSaving(true);
    try {
      const d = await api.saveUser({ ...form, id: userId || undefined, permissions: form.role === 'Custom' ? perms : {} });
      toast.success(d.message);
      onSaved();
    } catch (err) {
      if (err.errors) {
        setErrors(err.errors);
        document.getElementById(`uf-${Object.keys(err.errors)[0]}`)?.focus();
      }
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  const showRules = form.password !== '';

  return (
    <Sheet
      title={editing ? 'Edit user' : 'Add user'}
      titleId="uf-title"
      onClose={onClose}
      busy={saving}
      footer={(
        <>
          <button type="button" className="tb-btn tb-btn--ghost" onClick={onClose} disabled={saving}>Cancel</button>
          <button type="submit" form="user-form" className="tb-btn" disabled={saving || loading || !!loadError || avail.username?.state === 'checking' || avail.email?.state === 'checking'}>
            {saving ? 'Saving…' : editing ? 'Save changes' : 'Add user'}
          </button>
        </>
      )}
    >
      {loading ? (
        <div className="ac-state" role="status"><span className="ac-spin" aria-hidden="true" /> Loading…</div>
      ) : loadError ? (
        <div className="ac-state ac-state--error" role="alert"><p>{loadError}</p></div>
      ) : (
        <form id="user-form" onSubmit={onSubmit} noValidate className="ac-form">
          <div className="ac-grid">
            <Field id="uf-full_name" label="Full name" required error={errors.full_name}>
              <input id="uf-full_name" className="ac-input" autoComplete="off" maxLength={120} aria-invalid={!!errors.full_name} {...input('full_name')} />
            </Field>
            <Field id="uf-username" label="Username" required error={errors.username} hint={availHint('username')}>
              <input id="uf-username" className="ac-input" autoComplete="off" autoCapitalize="none" maxLength={50} aria-invalid={!!errors.username} {...input('username')} />
            </Field>
            <Field id="uf-email" label="Email" required error={errors.email} hint={availHint('email')}>
              <input id="uf-email" type="email" className="ac-input" autoComplete="off" maxLength={150} aria-invalid={!!errors.email} {...input('email')} />
            </Field>
            <Field id="uf-mobile" label="Mobile number" optional error={errors.mobile}>
              <input id="uf-mobile" type="tel" inputMode="tel" className="ac-input" autoComplete="off" maxLength={20} placeholder="+91 98765 43210" aria-invalid={!!errors.mobile} {...input('mobile')} />
            </Field>
          </div>

          <div className="ac-grid">
            <div>
              <PasswordField id="uf-password" label={editing ? 'New password' : 'Password'} value={form.password} onChange={set('password')} autoComplete="new-password" invalid={!!errors.password} />
              {errors.password && <p className="ac-error" role="alert">{errors.password}</p>}
            </div>
            <div>
              <PasswordField id="uf-confirm_password" label="Confirm password" value={form.confirm_password} onChange={set('confirm_password')} autoComplete="new-password" invalid={!!errors.confirm_password} />
              {errors.confirm_password && <p className="ac-error" role="alert">{errors.confirm_password}</p>}
            </div>
          </div>
          {editing && !showRules && <p className="ac-hint">Leave the password blank to keep the current one.</p>}
          {showRules && (
            <ul className="tb-rules" aria-label="Password rules">
              {passwordRules.map((r) => (
                <li key={r.key} className={r.test(form.password) ? 'is-ok' : ''}>
                  <span className="tb-rule-ico">{r.test(form.password) && <CheckIcon />}</span>
                  {r.label}
                </li>
              ))}
            </ul>
          )}

          <fieldset className="ac-fieldset">
            <legend>Access type</legend>
            <label className="ac-radio">
              <input type="radio" name="role" checked={form.role === 'Super Admin'} onChange={() => set('role')('Super Admin')} />
              <span><strong>Super Admin</strong> Full access to everything, including Access Control.</span>
            </label>
            <label className="ac-radio">
              <input type="radio" name="role" checked={form.role === 'Custom'} onChange={() => set('role')('Custom')} />
              <span><strong>Custom</strong> Choose which pages and actions this user can use.</span>
            </label>
            {errors.role && <p className="ac-error" role="alert">{errors.role}</p>}
          </fieldset>

          <Field id="uf-status" label="Status" error={errors.status} hint={isYou ? 'You cannot deactivate your own account.' : 'Inactive users cannot log in.'}>
            <select id="uf-status" className="ac-input" disabled={isYou} {...input('status')}>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </Field>

          {form.role === 'Custom' && (
            <div className="ac-field">
              <div className="ac-label-row"><span className="ac-label-text">Page access</span></div>
              <PermissionsTable value={perms} onChange={setPerms} />
            </div>
          )}
        </form>
      )}
    </Sheet>
  );
}
