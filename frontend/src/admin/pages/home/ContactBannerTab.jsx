import { useCallback, useEffect, useState } from 'react';
import { api } from '../../../services/api.js';
import { LoadState, Field } from '../../components/ui/Field.jsx';
import { useAuth } from '../../AuthContext.jsx';
import { canDo } from '../../permissions.js';
import { useToast } from '../../ToastContext.jsx';

const CUSTOM = '__custom';
const URL_RE = /^(https?:\/\/\S+|\/[A-Za-z0-9/_\-.?=&#%]*)$/i;

// Admin > Pages > Home > Contact Banner: the dark call-to-action banner with two WhatsApp buttons and an enquiry button.
export default function ContactBannerTab() {
  const { admin } = useAuth();
  const toast = useToast();
  const ro = !canDo(admin, 'home', 'edit');
  const [form, setForm] = useState(null);
  const [pages, setPages] = useState([]);
  const [desks, setDesks] = useState({});
  const [snapshot, setSnapshot] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);

  const apply = (b) => { setForm(b); setSnapshot(JSON.stringify(b)); setErrors({}); };
  const load = useCallback(() => {
    setLoading(true);
    setLoadError('');
    api.contactBanner().then((d) => { apply(d.banner); setPages(d.pages); setDesks(d.desks); }).catch((e) => setLoadError(e.message)).finally(() => setLoading(false));
  }, []);
  useEffect(load, [load]);

  const dirty = form && JSON.stringify(form) !== snapshot;
  const clearErr = (...keys) => setErrors((er) => { const n = { ...er }; keys.forEach((k) => delete n[k]); return n; });
  const setText = (k) => (e) => { setForm((f) => ({ ...f, [k]: e.target.value })); clearErr(k); };
  const setBtn = (key, p) => { setForm((f) => ({ ...f, [key]: { ...f[key], ...p } })); clearErr(`${key}_label`, `${key}_target`); };

  function validate() {
    const e = {};
    if (!form.heading.trim()) e.heading = 'Heading is required.';
    if (form.highlight.trim() && !form.heading.includes(form.highlight.trim())) e.highlight = 'Must be words that appear in the heading.';
    ['dubai', 'india', 'form'].forEach((k) => { if (form[k].enabled && !form[k].label.trim()) e[`${k}_label`] = 'Button text is required while the button is on.'; });
    if (form.form.enabled && form.form.target_type === 'custom' && !URL_RE.test(form.form.url.trim())) e.form_target = 'Enter a full web address starting with https:// (or a path like /about).';
    return e;
  }

  async function onSubmit(ev) {
    ev.preventDefault();
    if (ro) return;
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) {
      setTimeout(() => document.getElementById(`bn-${Object.keys(e)[0]}`)?.focus(), 0);
      toast.error('Please fix the highlighted fields.');
      return;
    }
    setSaving(true);
    try {
      const d = await api.saveContactBanner(form);
      toast.success(d.message);
      apply(d.banner);
    } catch (err) {
      if (err.errors) setErrors(err.errors);
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  const wa = (key, title) => (
    <div className="hm-btn">
      <h4 className="ft-sub">{title}</h4>
      <label className="ac-switch">
        <input type="checkbox" checked={form[key].enabled} disabled={ro} onChange={(e) => setBtn(key, { enabled: e.target.checked })} />
        <span>Show this button</span>
      </label>
      <Field id={`bn-${key}_label`} label="Button text" required={form[key].enabled} error={errors[`${key}_label`]}
        hint={desks[key] ? `Opens WhatsApp with ${desks[key]} (from the Header page).` : 'The Header page has no number for this desk, so the button stays hidden on the website until you add one.'}>
        <input id={`bn-${key}_label`} className="ac-input" maxLength={40} disabled={ro} value={form[key].label} onChange={(e) => setBtn(key, { label: e.target.value })} />
      </Field>
    </div>
  );

  return (
    <LoadState loading={loading} error={loadError} onRetry={load}>
      {form && (
        <form onSubmit={onSubmit} noValidate>
          <div className="ac-card ac-stack">
            <h3 className="ac-card-title">Banner text</h3>
            <Field id="bn-heading" label="Heading" required error={errors.heading}>
              <input id="bn-heading" className="ac-input" maxLength={200} disabled={ro} value={form.heading} onChange={setText('heading')} />
            </Field>
            <Field id="bn-highlight" label="Words shown in gold" optional error={errors.highlight} hint="Copy part of the heading exactly, for example “or Property Journey”.">
              <input id="bn-highlight" className="ac-input" maxLength={120} disabled={ro} value={form.highlight} onChange={setText('highlight')} />
            </Field>
            <Field id="bn-paragraph" label="Paragraph" optional error={errors.paragraph}>
              <textarea id="bn-paragraph" className="ac-input ac-textarea" rows={3} maxLength={400} disabled={ro} value={form.paragraph} onChange={setText('paragraph')} />
            </Field>
          </div>

          <div className="ac-card ac-stack">
            <h3 className="ac-card-title">Buttons</h3>
            {wa('dubai', 'WhatsApp Dubai button')}
            {wa('india', 'WhatsApp India button')}
            <div className="hm-btn">
              <h4 className="ft-sub">Enquiry button</h4>
              <label className="ac-switch">
                <input type="checkbox" checked={form.form.enabled} disabled={ro} onChange={(e) => setBtn('form', { enabled: e.target.checked })} />
                <span>Show this button</span>
              </label>
              <div className="ac-grid">
                <Field id="bn-form_label" label="Button text" required={form.form.enabled} error={errors.form_label}>
                  <input id="bn-form_label" className="ac-input" maxLength={40} disabled={ro} value={form.form.label} onChange={(e) => setBtn('form', { label: e.target.value })} />
                </Field>
                <Field id="bn-form_target" label="Opens" error={errors.form_target}>
                  <select id="bn-form_target" className="ac-input ac-select" disabled={ro} value={form.form.target_type === 'custom' ? CUSTOM : form.form.page_key}
                    onChange={(e) => (e.target.value === CUSTOM ? setBtn('form', { target_type: 'custom' }) : setBtn('form', { target_type: 'page', page_key: e.target.value }))}>
                    {pages.map((p) => <option key={p.key} value={p.key}>{p.label}</option>)}
                    <option value={CUSTOM}>Custom link…</option>
                  </select>
                  {form.form.target_type === 'custom' && (
                    <input className="ac-input ft-url" aria-label="Custom link address" placeholder="https://example.com" autoCapitalize="none" maxLength={300} disabled={ro} value={form.form.url} onChange={(e) => setBtn('form', { url: e.target.value })} />
                  )}
                </Field>
              </div>
            </div>
          </div>

          {!ro ? (
            <div className="ac-savebar">
              <button type="submit" className="tb-btn ac-btn-auto" disabled={saving || !dirty}>{saving ? 'Saving…' : 'Save changes'}</button>
            </div>
          ) : <p className="ac-hint">You have view-only access to this page.</p>}
        </form>
      )}
    </LoadState>
  );
}
