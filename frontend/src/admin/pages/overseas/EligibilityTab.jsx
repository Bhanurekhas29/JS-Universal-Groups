import { useCallback, useEffect, useState } from 'react';
import { ArrowUp, ArrowDown, Trash2, Plus } from 'lucide-react';
import { api } from '../../../services/api.js';
import { LoadState, Field } from '../../components/ui/Field.jsx';
import { useAuth } from '../../AuthContext.jsx';
import { canDo } from '../../permissions.js';
import { useToast } from '../../ToastContext.jsx';
import { usePaging } from '../../components/ui/Pagination.jsx';
import { IconPicker } from '../home/JobCategoriesTab.jsx';

// Admin > Pages > Overseas Jobs > Who Can Apply: heading, line under it and the requirement cards.
export default function EligibilityTab() {
  const { admin } = useAuth();
  const toast = useToast();
  const ro = !canDo(admin, 'overseas_jobs', 'edit');
  const [sec, setSec] = useState(null);
  const [cards, setCards] = useState([]);
  const [max, setMax] = useState(12);
  const [snapshot, setSnapshot] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);
  const paging = usePaging();

  const apply = (d) => { setSec(d.section); setCards(d.cards); setMax(d.max); setSnapshot(JSON.stringify([d.section, d.cards])); setErrors({}); };
  const load = useCallback(() => {
    setLoading(true); setLoadError('');
    api.eligibility().then(apply).catch((e) => setLoadError(e.message)).finally(() => setLoading(false));
  }, []);
  useEffect(load, [load]);

  const dirty = sec && JSON.stringify([sec, cards]) !== snapshot;
  const clearErr = (...k) => setErrors((er) => { const n = { ...er }; k.forEach((x) => delete n[x]); return n; });
  const setS = (k, v) => { setSec((s) => ({ ...s, [k]: v })); clearErr(k); };
  const patch = (i, p) => { setCards((l) => l.map((c, n) => (n === i ? { ...c, ...p } : c))); clearErr(`card_${i}_title`, `card_${i}_icon`, `card_${i}_description`); };
  const move = (i, d) => { setCards((l) => { const n = [...l]; const j = i + d; if (j < 0 || j >= n.length) return l; [n[i], n[j]] = [n[j], n[i]]; return n; }); setErrors({}); };
  const remove = (i) => { setCards((l) => l.filter((_, n) => n !== i)); setErrors({}); };
  const add = () => { paging.gotoLast('cards', cards.length + 1); setCards((l) => [...l, { icon: 'briefcase', title: '', description: '', visible: true }]); setErrors({}); setTimeout(() => document.getElementById(`el-card_${cards.length}_title`)?.focus(), 0); };

  async function onSubmit(ev) {
    ev.preventDefault();
    if (ro) return;
    const e = {};
    if (!sec.heading.trim()) e.heading = 'Heading is required.';
    cards.forEach((c, i) => { if (!c.title.trim()) e[`card_${i}_title`] = 'Title is required.'; });
    if (Object.keys(e).length) {
      setErrors(e);
      const first = Object.keys(e)[0];
      const m = first.match(/^card_(\d+)/); if (m) paging.gotoIndex('cards', Number(m[1]));
      setTimeout(() => document.getElementById(`el-${first}`)?.focus(), 0);
      toast.error('Please fix the highlighted fields.');
      return;
    }
    setSaving(true);
    try {
      const d = await api.saveEligibility({ section: sec, cards });
      apply(d); toast.success(d.message);
    } catch (err) {
      if (err.errors) setErrors(err.errors);
      toast.error(err.message);
    } finally { setSaving(false); }
  }

  const [from, to] = sec ? paging.slice('cards', cards.length) : [0, 0];
  return (
    <LoadState loading={loading} error={loadError} onRetry={load}>
      {sec && (
        <form onSubmit={onSubmit} noValidate>
          <div className="ac-card ac-stack">
            <h3 className="ac-card-title">Section text</h3>
            <label className="ac-switch"><input type="checkbox" checked={sec.visible} disabled={ro} onChange={(e) => setS('visible', e.target.checked)} /><span>Show this section on the website</span></label>
            <Field id="el-heading" label="Heading" required error={errors.heading}>
              <input id="el-heading" className="ac-input" maxLength={200} disabled={ro} value={sec.heading} onChange={(e) => setS('heading', e.target.value)} />
            </Field>
            <Field id="el-subtitle" label="Line under the heading" optional error={errors.subtitle}>
              <textarea id="el-subtitle" className="ac-input ac-textarea" rows={3} maxLength={400} disabled={ro} value={sec.subtitle} onChange={(e) => setS('subtitle', e.target.value)} />
            </Field>
          </div>
          <div className="ac-card ac-stack">
            <h3 className="ac-card-title">Requirement cards</h3>
            <ul className="hd-links">
              {cards.slice(from, to).map((c, k) => { const i = from + k; return (
                <li key={i} className={`jo-card${errors[`card_${i}_title`] ? ' has-error' : ''}`}>
                  <div className="jo-card-top">
                    <IconPicker id={`el-card_${i}_icon`} value={c.icon} disabled={ro} error={errors[`card_${i}_icon`]} onChange={(v) => patch(i, { icon: v })} />
                    <div className="hd-link-main">
                      <input id={`el-card_${i}_title`} className="ac-input" aria-label="Title" placeholder="Title, e.g. A valid passport" maxLength={100} disabled={ro} value={c.title} onChange={(e) => patch(i, { title: e.target.value })} />
                      {errors[`card_${i}_title`] && <p className="ac-error" role="alert">{errors[`card_${i}_title`]}</p>}
                    </div>
                  </div>
                  <textarea className="ac-input ac-textarea" rows={3} aria-label="Description" placeholder="Short description" maxLength={300} disabled={ro} value={c.description} onChange={(e) => patch(i, { description: e.target.value })} />
                  <label className="ac-switch hd-vis"><input type="checkbox" checked={c.visible} disabled={ro} onChange={(e) => patch(i, { visible: e.target.checked })} /><span>Visible</span></label>
                  <div className="hd-move">
                    <button type="button" className="ac-iconbtn" aria-label="Move up" disabled={ro || i === 0} onClick={() => move(i, -1)}><ArrowUp size={18} /></button>
                    <button type="button" className="ac-iconbtn" aria-label="Move down" disabled={ro || i === cards.length - 1} onClick={() => move(i, 1)}><ArrowDown size={18} /></button>
                    <button type="button" className="ac-iconbtn ac-iconbtn--danger" aria-label="Remove" disabled={ro} onClick={() => remove(i)}><Trash2 size={18} /></button>
                  </div>
                </li>
              ); })}
              {cards.length === 0 && <li className="ac-hint">No cards. The section stays hidden on the website until you add some.</li>}
            </ul>
            {paging.bar('cards', cards.length)}
            {cards.length < max ? <button type="button" className="ft-add" disabled={ro} onClick={add}><Plus size={18} aria-hidden="true" />Add card</button> : <p className="ac-hint">You can add up to {max} cards.</p>}
          </div>
          {!ro ? <div className="ac-savebar"><button type="submit" className="tb-btn ac-btn-auto" disabled={saving || !dirty}>{saving ? 'Saving…' : 'Save changes'}</button></div> : <p className="ac-hint">You have view-only access to this page.</p>}
        </form>
      )}
    </LoadState>
  );
}
