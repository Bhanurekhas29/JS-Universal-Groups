import { useCallback, useEffect, useState } from 'react';
import { ArrowUp, ArrowDown, Trash2, Plus } from 'lucide-react';
import { api } from '../../../services/api.js';
import { LoadState, Field } from '../../components/ui/Field.jsx';
import { useAuth } from '../../AuthContext.jsx';
import { canDo } from '../../permissions.js';
import { useToast } from '../../ToastContext.jsx';
import { usePaging } from '../../components/ui/Pagination.jsx';
import ImagePicker from '../home/ImagePicker.jsx';
import { IconPicker } from '../home/JobCategoriesTab.jsx';

const TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const checkImage = (f) => (!TYPES.includes(f.type) ? 'Background image must be a JPG, PNG, WEBP or GIF image.' : f.size > 2 * 1024 * 1024 ? 'Background image must be 2 MB or smaller.' : '');
const TEXT_FIELDS = ['heading', 'subtitle', 'initial_count', 'more_label', 'less_label'];

// Admin > Pages > Overseas Jobs > Support Process: section texts, the step cards and the important notice box.
export default function SupportProcessTab() {
  const { admin } = useAuth();
  const toast = useToast();
  const ro = !canDo(admin, 'overseas_jobs', 'edit');
  const [form, setForm] = useState(null);
  const [steps, setSteps] = useState([]);
  const [bg, setBg] = useState({ saved: null, file: null, removed: false });
  const [maxSteps, setMaxSteps] = useState(60);
  const [snapshot, setSnapshot] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);
  const paging = usePaging();

  const snap = (f, s, b) => JSON.stringify([f, s, { saved: b.saved, file: b.file ? b.file.name + b.file.size : '', removed: b.removed }]);
  const apply = (d) => {
    const s = d.section;
    const f = {}; TEXT_FIELDS.forEach((k) => { f[k] = String(s[k] ?? ''); });
    const b = { saved: s.bg_image, file: null, removed: false };
    setForm(f); setSteps(d.steps); setBg(b); setSnapshot(snap(f, d.steps, b)); setErrors({});
  };
  const load = useCallback(() => {
    setLoading(true);
    setLoadError('');
    api.supportSteps().then((d) => { apply(d); setMaxSteps(d.max_steps); }).catch((e) => setLoadError(e.message)).finally(() => setLoading(false));
  }, []);
  useEffect(load, [load]);

  const dirty = form && snap(form, steps, bg) !== snapshot;
  const clearErr = (...keys) => setErrors((er) => { const n = { ...er }; keys.forEach((k) => delete n[k]); return n; });
  const resetErrors = () => setErrors((er) => Object.fromEntries(Object.entries(er).filter(([k]) => !k.startsWith('step_'))));
  const setText = (k) => (e) => { setForm((f) => ({ ...f, [k]: e.target.value })); clearErr(k); };

  const patch = (i, p) => { setSteps((l) => l.map((c, n) => (n === i ? { ...c, ...p } : c))); clearErr(`step_${i}_title`, `step_${i}_icon`); };
  const move = (i, d) => { setSteps((l) => { const n = [...l]; const j = i + d; if (j < 0 || j >= n.length) return l; [n[i], n[j]] = [n[j], n[i]]; return n; }); resetErrors(); };
  const remove = (i) => { setSteps((l) => l.filter((_, n) => n !== i)); resetErrors(); };
  const add = () => { paging.gotoLast('steps', steps.length + 1); setSteps((l) => [...l, { icon: 'checklist', title: '', description: '', visible: true }]); resetErrors(); setTimeout(() => document.getElementById(`sp-step_${steps.length}_title`)?.focus(), 0); };

  function validate() {
    const e = {};
    if (!form.heading.trim()) e.heading = 'Heading is required.';
    if (!/^\d+$/.test(form.initial_count) || Number(form.initial_count) < 1 || Number(form.initial_count) > 24) e.initial_count = 'Enter a number from 1 to 24.';
    if (!form.more_label.trim()) e.more_label = 'Required.';
    if (!form.less_label.trim()) e.less_label = 'Required.';
    steps.forEach((c, i) => { if (!c.title.trim()) e[`step_${i}_title`] = 'Title is required.'; });
    return e;
  }
  const showErrors = (e) => {
    setErrors(e);
    const first = Object.keys(e)[0];
    const m = first?.match(/^step_(\d+)/); if (m) paging.gotoIndex('steps', Number(m[1]));
    return first;
  };

  async function onSubmit(ev) {
    ev.preventDefault();
    if (ro) return;
    const e = validate();
    if (Object.keys(e).length) {
      const first = showErrors(e);
      setTimeout(() => document.getElementById(`sp-${first}`)?.focus(), 0);
      toast.error('Please fix the highlighted fields.');
      return;
    }
    const fd = new FormData();
    fd.append('data', JSON.stringify({ ...form, initial_count: Number(form.initial_count), part: 'section', remove_bg: bg.removed && !bg.file, steps }));
    if (bg.file) fd.append('bg_image', bg.file);
    setSaving(true);
    try {
      const d = await api.saveSupportSteps(fd);
      toast.success(d.message);
      apply(d);
    } catch (err) {
      if (err.errors) showErrors(err.errors);
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  const [from] = form ? paging.slice('steps', steps.length) : [0];

  return (
    <LoadState loading={loading} error={loadError} onRetry={load}>
      {form && (
        <form onSubmit={onSubmit} noValidate>
          <div className="ac-card ac-stack">
            <h3 className="ac-card-title">Section text</h3>
            <Field id="sp-heading" label="Heading" required error={errors.heading}>
              <input id="sp-heading" className="ac-input" maxLength={200} disabled={ro} value={form.heading} onChange={setText('heading')} />
            </Field>
            <Field id="sp-subtitle" label="Line under the heading" optional error={errors.subtitle}>
              <input id="sp-subtitle" className="ac-input" maxLength={300} disabled={ro} value={form.subtitle} onChange={setText('subtitle')} />
            </Field>
            <div className="hm-btn">
              <h4 className="ft-sub">Background photo</h4>
              <ImagePicker label="Background photo" file={bg.file} savedPath={bg.saved} removed={bg.removed} error={errors.bg_image} ro={ro} canRemove
                onPick={(f) => { const m = checkImage(f); if (m) setErrors((er) => ({ ...er, bg_image: m })); else { clearErr('bg_image'); setBg((b) => ({ ...b, file: f, removed: false })); } }}
                onRemove={() => setBg((b) => ({ ...b, file: null, removed: true }))}
                onUndoRemove={() => setBg((b) => ({ ...b, removed: false }))} />
            </div>
          </div>

          <div className="ac-card ac-stack">
            <h3 className="ac-card-title">Step cards</h3>
            <div className="ac-grid">
              <Field id="sp-initial_count" label="Cards shown first" hint="The rest appear when a visitor taps the button below the cards." error={errors.initial_count}>
                <input id="sp-initial_count" className="ac-input" inputMode="numeric" maxLength={2} disabled={ro} value={form.initial_count} onChange={setText('initial_count')} />
              </Field>
              <Field id="sp-more_label" label="Button text: show more" required error={errors.more_label}>
                <input id="sp-more_label" className="ac-input" maxLength={40} disabled={ro} value={form.more_label} onChange={setText('more_label')} />
              </Field>
              <Field id="sp-less_label" label="Button text: show less" required error={errors.less_label}>
                <input id="sp-less_label" className="ac-input" maxLength={40} disabled={ro} value={form.less_label} onChange={setText('less_label')} />
              </Field>
            </div>
            <ul className="hd-links">
              {steps.slice(...paging.slice('steps', steps.length)).map((c, k) => {
                const i = from + k;
                return (
                  <li key={i} className={`jo-card${errors[`step_${i}_title`] || errors[`step_${i}_icon`] ? ' has-error' : ''}`}>
                    <div className="jo-card-top">
                      <IconPicker id={`sp-step_${i}_icon`} value={c.icon} disabled={ro} error={errors[`step_${i}_icon`]} onChange={(v) => patch(i, { icon: v })} />
                      <div className="hd-link-main">
                        <input id={`sp-step_${i}_title`} className="ac-input" aria-label="Title" placeholder="Title, e.g. Work Permit & Visa Filing" maxLength={100} disabled={ro} value={c.title} onChange={(e) => patch(i, { title: e.target.value })} />
                        {errors[`step_${i}_title`] && <p className="ac-error" role="alert">{errors[`step_${i}_title`]}</p>}
                      </div>
                    </div>
                    <textarea className="ac-input ac-textarea" rows={3} aria-label="Description" placeholder="Short description" maxLength={300} disabled={ro} value={c.description} onChange={(e) => patch(i, { description: e.target.value })} />
                    <label className="ac-switch hd-vis"><input type="checkbox" checked={c.visible} disabled={ro} onChange={(e) => patch(i, { visible: e.target.checked })} /><span>Visible</span></label>
                    <div className="hd-move">
                      <button type="button" className="ac-iconbtn" aria-label="Move up" disabled={ro || i === 0} onClick={() => move(i, -1)}><ArrowUp size={18} /></button>
                      <button type="button" className="ac-iconbtn" aria-label="Move down" disabled={ro || i === steps.length - 1} onClick={() => move(i, 1)}><ArrowDown size={18} /></button>
                      <button type="button" className="ac-iconbtn ac-iconbtn--danger" aria-label="Remove" disabled={ro} onClick={() => remove(i)}><Trash2 size={18} /></button>
                    </div>
                  </li>
                );
              })}
              {steps.length === 0 && <li className="ac-hint">No cards. The cards area is hidden on the website.</li>}
            </ul>
            {paging.bar('steps', steps.length)}
            {steps.length < maxSteps ? (
              <button type="button" className="ft-add" disabled={ro} onClick={add}><Plus size={18} aria-hidden="true" />Add step card</button>
            ) : <p className="ac-hint">You can add up to {maxSteps} cards.</p>}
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
