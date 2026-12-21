import { useCallback, useEffect, useState } from 'react';
import { ArrowUp, ArrowDown, Trash2, Plus } from 'lucide-react';
import { api } from '../../../services/api.js';
import { LoadState, Field } from '../../components/ui/Field.jsx';
import { useAuth } from '../../AuthContext.jsx';
import { canDo } from '../../permissions.js';
import { useToast } from '../../ToastContext.jsx';

// Admin > Pages > Overseas Jobs > Work Permit Support: intro text and the two tick lists.
export default function PermitTab() {
  const { admin } = useAuth();
  const toast = useToast();
  const ro = !canDo(admin, 'overseas_jobs', 'edit');
  const [sec, setSec] = useState(null);
  const [pts, setPts] = useState({ help: [], decide: [] });
  const [max, setMax] = useState(12);
  const [snapshot, setSnapshot] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);

  const apply = (d) => { setSec(d.section); setPts(d.points); setMax(d.max); setSnapshot(JSON.stringify([d.section, d.points])); setErrors({}); };
  const load = useCallback(() => {
    setLoading(true); setLoadError('');
    api.permit().then(apply).catch((e) => setLoadError(e.message)).finally(() => setLoading(false));
  }, []);
  useEffect(load, [load]);

  const dirty = sec && JSON.stringify([sec, pts]) !== snapshot;
  const setS = (k, v) => { setSec((s) => ({ ...s, [k]: v })); setErrors((e) => ({ ...e, [k]: undefined })); };
  const patch = (side, i, p) => { setPts((o) => ({ ...o, [side]: o[side].map((x, n) => (n === i ? { ...x, ...p } : x)) })); setErrors((e) => ({ ...e, [`${side}_${i}`]: undefined })); };
  const move = (side, i, d) => { setPts((o) => { const l = [...o[side]]; const j = i + d; if (j < 0 || j >= l.length) return o; [l[i], l[j]] = [l[j], l[i]]; return { ...o, [side]: l }; }); setErrors({}); };
  const remove = (side, i) => { setPts((o) => ({ ...o, [side]: o[side].filter((_, n) => n !== i) })); setErrors({}); };
  const add = (side) => { setPts((o) => ({ ...o, [side]: [...o[side], { text: '', visible: true }] })); setErrors({}); setTimeout(() => document.getElementById(`pm-${side}_${pts[side].length}`)?.focus(), 0); };

  async function onSubmit(ev) {
    ev.preventDefault();
    if (ro) return;
    const e = {};
    if (!sec.heading.trim()) e.heading = 'Heading is required.';
    ['help', 'decide'].forEach((s) => pts[s].forEach((p, i) => { if (!p.text.trim()) e[`${s}_${i}`] = 'Text is required.'; }));
    if (Object.keys(e).length) {
      setErrors(e);
      setTimeout(() => document.getElementById(`pm-${Object.keys(e)[0]}`)?.focus(), 0);
      toast.error('Please fix the highlighted fields.');
      return;
    }
    setSaving(true);
    try {
      const d = await api.savePermit({ section: sec, points: pts });
      apply(d); toast.success(d.message);
    } catch (err) {
      if (err.errors) setErrors(err.errors);
      toast.error(err.message);
    } finally { setSaving(false); }
  }

  const list = (side, title) => (
    <div className="ac-card ac-stack">
      <h3 className="ac-card-title">{title}</h3>
      <ul className="hd-links">
        {pts[side].map((p, i) => (
          <li key={i} className={errors[`${side}_${i}`] ? 'has-error' : ''}>
            <div className="hd-link-main">
              <input id={`pm-${side}_${i}`} className="ac-input" aria-label={`Point ${i + 1}`} maxLength={200} disabled={ro} value={p.text} onChange={(e) => patch(side, i, { text: e.target.value })} />
              {errors[`${side}_${i}`] && <p className="ac-error" role="alert">{errors[`${side}_${i}`]}</p>}
            </div>
            <label className="ac-switch hd-vis"><input type="checkbox" checked={p.visible} disabled={ro} onChange={(e) => patch(side, i, { visible: e.target.checked })} /><span>Visible</span></label>
            <div className="hd-move">
              <button type="button" className="ac-iconbtn" aria-label="Move up" disabled={ro || i === 0} onClick={() => move(side, i, -1)}><ArrowUp size={18} /></button>
              <button type="button" className="ac-iconbtn" aria-label="Move down" disabled={ro || i === pts[side].length - 1} onClick={() => move(side, i, 1)}><ArrowDown size={18} /></button>
              <button type="button" className="ac-iconbtn ac-iconbtn--danger" aria-label="Remove" disabled={ro} onClick={() => remove(side, i)}><Trash2 size={18} /></button>
            </div>
          </li>
        ))}
        {pts[side].length === 0 && <li className="ac-hint">No points in this list.</li>}
      </ul>
      {pts[side].length < max ? <button type="button" className="ft-add" disabled={ro} onClick={() => add(side)}><Plus size={18} aria-hidden="true" />Add point</button> : <p className="ac-hint">You can add up to {max} points.</p>}
    </div>
  );

  return (
    <LoadState loading={loading} error={loadError} onRetry={load}>
      {sec && (
        <form onSubmit={onSubmit} noValidate>
          <div className="ac-card ac-stack">
            <h3 className="ac-card-title">Section text</h3>
            <label className="ac-switch"><input type="checkbox" checked={sec.visible} disabled={ro} onChange={(e) => setS('visible', e.target.checked)} /><span>Show this section on the website</span></label>
            <Field id="pm-heading" label="Heading" required error={errors.heading}>
              <input id="pm-heading" className="ac-input" maxLength={200} disabled={ro} value={sec.heading} onChange={(e) => setS('heading', e.target.value)} />
            </Field>
            <Field id="pm-intro" label="Intro text" optional error={errors.intro}>
              <textarea id="pm-intro" className="ac-input ac-textarea" rows={4} maxLength={800} disabled={ro} value={sec.intro} onChange={(e) => setS('intro', e.target.value)} />
            </Field>
            <div className="ft-fields">
              <Field id="pm-help_title" label="Left list title" error={errors.help_title}>
                <input id="pm-help_title" className="ac-input" maxLength={100} disabled={ro} value={sec.help_title} onChange={(e) => setS('help_title', e.target.value)} />
              </Field>
              <Field id="pm-decide_title" label="Right list title" error={errors.decide_title}>
                <input id="pm-decide_title" className="ac-input" maxLength={100} disabled={ro} value={sec.decide_title} onChange={(e) => setS('decide_title', e.target.value)} />
              </Field>
            </div>
            <Field id="pm-footnote" label="Small line under the lists" optional error={errors.footnote}>
              <input id="pm-footnote" className="ac-input" maxLength={300} disabled={ro} value={sec.footnote} onChange={(e) => setS('footnote', e.target.value)} />
            </Field>
          </div>
          {list('help', sec.help_title || 'Left list')}
          {list('decide', sec.decide_title || 'Right list')}
          {!ro ? <div className="ac-savebar"><button type="submit" className="tb-btn ac-btn-auto" disabled={saving || !dirty}>{saving ? 'Saving…' : 'Save changes'}</button></div> : <p className="ac-hint">You have view-only access to this page.</p>}
        </form>
      )}
    </LoadState>
  );
}
