import { useCallback, useEffect, useState } from 'react';
import { api } from '../../../services/api.js';
import { LoadState, Field } from '../../components/ui/Field.jsx';
import { useAuth } from '../../AuthContext.jsx';
import { canDo } from '../../permissions.js';
import { useToast } from '../../ToastContext.jsx';

// Admin > Pages > Overseas Jobs > Important Notice: the peach notice box under the support steps.
export default function ImportantNoticeTab() {
  const { admin } = useAuth();
  const toast = useToast();
  const ro = !canDo(admin, 'overseas_jobs', 'edit');
  const [form, setForm] = useState(null);
  const [snapshot, setSnapshot] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);

  const apply = (d) => {
    const s = d.section;
    const f = { notice_enabled: s.notice_enabled, notice_label: s.notice_label || '', notice_text: s.notice_text || '' };
    setForm(f); setSnapshot(JSON.stringify(f)); setErrors({});
  };
  const load = useCallback(() => {
    setLoading(true);
    setLoadError('');
    api.supportSteps().then(apply).catch((e) => setLoadError(e.message)).finally(() => setLoading(false));
  }, []);
  useEffect(load, [load]);

  const dirty = form && JSON.stringify(form) !== snapshot;
  const setText = (k) => (e) => { setForm((f) => ({ ...f, [k]: e.target.value })); setErrors((er) => ({ ...er, [k]: undefined })); };

  async function onSubmit(ev) {
    ev.preventDefault();
    if (ro) return;
    if (form.notice_enabled && !form.notice_text.trim()) {
      setErrors({ notice_text: 'Enter the notice text, or switch the notice off.' });
      setTimeout(() => document.getElementById('in-notice_text')?.focus(), 0);
      toast.error('Please fix the highlighted fields.');
      return;
    }
    const fd = new FormData();
    fd.append('data', JSON.stringify({ ...form, part: 'notice' }));
    setSaving(true);
    try {
      const d = await api.saveSupportSteps(fd);
      toast.success(d.message);
      apply(d);
    } catch (err) {
      if (err.errors) setErrors(err.errors);
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <LoadState loading={loading} error={loadError} onRetry={load}>
      {form && (
        <form onSubmit={onSubmit} noValidate>
          <div className="ac-card ac-stack">
            <h3 className="ac-card-title">Important notice box</h3>
            <p className="ac-hint">The box shown under the support steps on the Overseas Jobs page.</p>
            <label className="ac-switch"><input type="checkbox" checked={form.notice_enabled} disabled={ro} onChange={(e) => setForm((f) => ({ ...f, notice_enabled: e.target.checked }))} /><span>Show the notice box</span></label>
            <Field id="in-notice_label" label="Bold label" optional error={errors.notice_label} hint="Shown in bold before the text, e.g. Important Notice:">
              <input id="in-notice_label" className="ac-input" maxLength={60} disabled={ro} value={form.notice_label} onChange={setText('notice_label')} />
            </Field>
            <Field id="in-notice_text" label="Notice text" error={errors.notice_text}>
              <textarea id="in-notice_text" className="ac-input ac-textarea" rows={4} maxLength={500} disabled={ro} value={form.notice_text} onChange={setText('notice_text')} />
            </Field>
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
