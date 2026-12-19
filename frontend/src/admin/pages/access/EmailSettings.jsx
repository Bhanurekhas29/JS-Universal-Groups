import { useCallback, useEffect, useState } from 'react';
import { api } from '../../../services/api.js';
import { PageHeader, LoadState, Field } from '../../components/ui/Field.jsx';
import PasswordField from '../../components/topbar/PasswordField.jsx';
import { useToast } from '../../ToastContext.jsx';

// Picking a provider fills the connection details (they can still be edited)
const PROVIDERS = {
  gmail: { label: 'Gmail', host: 'smtp.gmail.com', port: '587', encryption: 'tls', note: 'Gmail needs an app password (Google Account > Security > 2-Step Verification > App passwords), not your normal password.' },
  hostinger: { label: 'Hostinger', host: 'smtp.hostinger.com', port: '465', encryption: 'ssl', note: 'Use the full email address and password of the mailbox created in Hostinger.' },
};
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const fromServer = (e) => ({
  provider: e.provider, smtp_host: e.smtp_host, smtp_port: String(e.smtp_port || ''), encryption: e.encryption,
  email_id: e.email_id, password: '', from_name: e.from_name, from_email: e.from_email, reply_to: e.reply_to, notify_to: e.notify_to,
});

export default function EmailSettings() {
  const toast = useToast();
  const [form, setForm] = useState(null);
  const [snapshot, setSnapshot] = useState('');
  const [hasPassword, setHasPassword] = useState(false);
  const [testTo, setTestTo] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState(null); // { ok, message }

  const load = useCallback(() => {
    setLoading(true);
    setLoadError('');
    api.emailSettings()
      .then((d) => {
        const f = fromServer(d.email);
        setForm(f);
        setSnapshot(JSON.stringify(f));
        setHasPassword(d.email.has_password);
        setTestTo(d.email.test_recipient || d.email.admin_email || '');
      })
      .catch((e) => setLoadError(e.message))
      .finally(() => setLoading(false));
  }, []);
  useEffect(load, [load]);

  const dirty = form && JSON.stringify(form) !== snapshot;

  const set = (k) => (e) => {
    const v = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm((f) => ({ ...f, [k]: v }));
    setErrors((er) => (er[k] ? { ...er, [k]: undefined } : er));
  };

  function chooseProvider(e) {
    const p = PROVIDERS[e.target.value];
    setForm((f) => ({ ...f, provider: e.target.value, smtp_host: p.host, smtp_port: p.port, encryption: p.encryption }));
  }

  function validate() {
    const e = {};
    const req = (k) => { if (!String(form[k]).trim()) e[k] = 'This field is required.'; };
    req('smtp_host'); req('smtp_port'); req('email_id'); req('from_email');
    if (!hasPassword && !form.password) e.password = 'Password is required.';
    if (form.smtp_port && !/^\d+$/.test(form.smtp_port.trim())) e.smtp_port = 'Enter a valid port number.';
    ['email_id', 'from_email', 'reply_to', 'notify_to'].forEach((k) => {
      if (form[k].trim() && !EMAIL_RE.test(form[k].trim())) e[k] = 'Enter a valid email address.';
    });
    return e;
  }

  async function onSubmit(ev) {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) {
      document.getElementById(`em-${Object.keys(e)[0]}`)?.focus();
      return;
    }
    setSaving(true);
    try {
      const d = await api.saveEmail(form);
      toast.success(d.message);
      const f = fromServer(d.email);
      setForm(f);
      setSnapshot(JSON.stringify(f));
      setHasPassword(d.email.has_password);
      setTestResult(null);
    } catch (err) {
      if (err.errors) setErrors(err.errors);
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function sendTest() {
    if (!EMAIL_RE.test(testTo.trim())) {
      setTestResult({ ok: false, message: 'Enter a valid email address to send the test to.' });
      return;
    }
    setTesting(true);
    setTestResult(null);
    try {
      const d = await api.testEmail(testTo.trim());
      setTestResult({ ok: true, message: d.message });
      toast.success('Test email sent');
    } catch (err) {
      setTestResult({ ok: false, message: err.message });
      toast.error('Test email failed');
    } finally {
      setTesting(false);
    }
  }

  const provider = form && PROVIDERS[form.provider];

  return (
    <section className="ac-page">
      <PageHeader title="Email Settings" description="Connect an email account so the website can send emails, such as new enquiry alerts." />
      <LoadState loading={loading} error={loadError} onRetry={load}>
        {form && (
          <>
            <form onSubmit={onSubmit} noValidate>
              <div className="ac-card ac-stack">
                <h3 className="ac-card-title">Connection</h3>
                <Field id="em-provider" label="Email provider" error={errors.provider} hint={provider.note}>
                  <select id="em-provider" className="ac-input" value={form.provider} onChange={chooseProvider}>
                    {Object.entries(PROVIDERS).map(([k, p]) => <option key={k} value={k}>{p.label}</option>)}
                  </select>
                </Field>
                <div className="ac-grid ac-grid--3">
                  <Field id="em-smtp_host" label="SMTP host" required error={errors.smtp_host}>
                    <input id="em-smtp_host" className="ac-input" autoCapitalize="none" value={form.smtp_host} onChange={set('smtp_host')} />
                  </Field>
                  <Field id="em-smtp_port" label="Port" required error={errors.smtp_port}>
                    <input id="em-smtp_port" className="ac-input" inputMode="numeric" value={form.smtp_port} onChange={set('smtp_port')} />
                  </Field>
                  <Field id="em-encryption" label="Encryption" error={errors.encryption}>
                    <select id="em-encryption" className="ac-input" value={form.encryption} onChange={set('encryption')}>
                      <option value="tls">TLS (STARTTLS)</option>
                      <option value="ssl">SSL</option>
                    </select>
                  </Field>
                </div>
                <div className="ac-grid">
                  <Field id="em-email_id" label="Email ID" required error={errors.email_id}>
                    <input id="em-email_id" type="email" className="ac-input" autoComplete="off" autoCapitalize="none" value={form.email_id} onChange={set('email_id')} />
                  </Field>
                  <div>
                    <PasswordField
                      id="em-password"
                      label={hasPassword ? 'Password (saved)' : 'Password'}
                      value={form.password}
                      onChange={(v) => { setForm((f) => ({ ...f, password: v })); setErrors((er) => ({ ...er, password: undefined })); }}
                      autoComplete="new-password"
                      invalid={!!errors.password}
                    />
                    {errors.password ? <p className="ac-error" role="alert">{errors.password}</p> : (
                      <p className="ac-hint">{hasPassword ? 'A password is saved. Leave blank to keep it.' : 'Stored encrypted. It is never shown again.'}</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="ac-card ac-stack">
                <h3 className="ac-card-title">Sender</h3>
                <div className="ac-grid">
                  <Field id="em-from_name" label="From name" optional error={errors.from_name}>
                    <input id="em-from_name" className="ac-input" maxLength={120} value={form.from_name} onChange={set('from_name')} />
                  </Field>
                  <Field id="em-from_email" label="From email" required error={errors.from_email}>
                    <input id="em-from_email" type="email" className="ac-input" autoCapitalize="none" value={form.from_email} onChange={set('from_email')} />
                  </Field>
                  <Field id="em-reply_to" label="Reply-to email" optional error={errors.reply_to}>
                    <input id="em-reply_to" type="email" className="ac-input" autoCapitalize="none" value={form.reply_to} onChange={set('reply_to')} />
                  </Field>
                  <Field id="em-notify_to" label="Send new enquiries to" optional error={errors.notify_to} hint="Leave blank to skip enquiry alert emails.">
                    <input id="em-notify_to" type="email" className="ac-input" autoCapitalize="none" value={form.notify_to} onChange={set('notify_to')} />
                  </Field>
                </div>
              </div>

              <div className="ac-savebar">
                <button type="submit" className="tb-btn ac-btn-auto" disabled={saving || !dirty}>{saving ? 'Saving…' : 'Save changes'}</button>
              </div>
            </form>

            <div className="ac-card ac-stack">
              <h3 className="ac-card-title">Send a test email</h3>
              <p className="ac-hint">Uses the saved settings. Save your changes first{dirty ? ' (you have unsaved changes).' : '.'}</p>
              <div className="ac-testrow">
                <Field id="em-test" label="Send test to" className="ac-grow">
                  <input id="em-test" type="email" className="ac-input" autoCapitalize="none" value={testTo} onChange={(e) => setTestTo(e.target.value)} />
                </Field>
                <button type="button" className="tb-btn ac-btn-auto" onClick={sendTest} disabled={testing || dirty}>
                  {testing ? 'Sending…' : 'Send test email'}
                </button>
              </div>
              {testResult && (
                <div className={`tb-alert${testResult.ok ? ' tb-alert--ok' : ''}`} role={testResult.ok ? 'status' : 'alert'}>{testResult.message}</div>
              )}
            </div>
          </>
        )}
      </LoadState>
    </section>
  );
}
