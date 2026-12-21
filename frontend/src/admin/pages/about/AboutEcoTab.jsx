import { useCallback, useEffect, useState } from 'react';
import { ArrowUp, ArrowDown, Trash2, Plus } from 'lucide-react';
import { api } from '../../../services/api.js';
import { LoadState, Field } from '../../components/ui/Field.jsx';
import { useAuth } from '../../AuthContext.jsx';
import { canDo } from '../../permissions.js';
import { useToast } from '../../ToastContext.jsx';
import { usePaging } from '../../components/ui/Pagination.jsx';
import { IconPicker } from '../home/JobCategoriesTab.jsx';

// Admin > Pages > About > Ecosystem: heading and the ecosystem cards (icon, title, description).
export default function AboutEcoTab() {
  const { admin } = useAuth();
  const toast = useToast();
  const ro = !canDo(admin, 'about', 'edit');
  const [form, setForm] = useState(null);
  const [cards, setCards] = useState([]);
  const [maxCards, setMaxCards] = useState(40);
  const [pages, setPages] = useState([]);
  const [snapshot, setSnapshot] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);
  const paging = usePaging();

  const apply = (d) => {
    const s = d.section;
    const f = { heading: s.heading, initial_count: String(s.initial_count), more_label: s.more_label, less_label: s.less_label };
    setForm(f); setCards(d.cards); setSnapshot(JSON.stringify([f, d.cards])); setErrors({});
  };
  const load = useCallback(() => {
    setLoading(true);
    setLoadError('');
    api.aboutEco().then((d) => { apply(d); setMaxCards(d.max_cards); setPages(d.pages); }).catch((e) => setLoadError(e.message)).finally(() => setLoading(false));
  }, []);
  useEffect(load, [load]);

  const dirty = form && JSON.stringify([form, cards]) !== snapshot;
  const clearErr = (...keys) => setErrors((er) => { const n = { ...er }; keys.forEach((k) => delete n[k]); return n; });
  const resetCardErrors = () => setErrors((er) => Object.fromEntries(Object.entries(er).filter(([k]) => !k.startsWith('card_'))));
  const setText = (k) => (e) => { setForm((f) => ({ ...f, [k]: e.target.value })); clearErr(k); };

  const patch = (i, p) => { setCards((l) => l.map((c, n) => (n === i ? { ...c, ...p } : c))); clearErr(`card_${i}_title`, `card_${i}_icon`); };
  const move = (i, d) => { setCards((l) => { const n = [...l]; const j = i + d; if (j < 0 || j >= n.length) return l; [n[i], n[j]] = [n[j], n[i]]; return n; }); resetCardErrors(); };
  const remove = (i) => { setCards((l) => l.filter((_, n) => n !== i)); resetCardErrors(); };
  const add = () => { paging.gotoLast('cards', cards.length + 1); setCards((l) => [...l, { icon: 'briefcase', title: '', description: '', btn_label: '', btn_page_key: 'overseas_jobs', btn_url: '', visible: true }]); resetCardErrors(); setTimeout(() => document.getElementById(`ae-card_${cards.length}_title`)?.focus(), 0); };

  function validate() {
    const e = {};
    if (!form.heading.trim()) e.heading = 'Heading is required.';
    if (!/^\d+$/.test(form.initial_count) || Number(form.initial_count) < 1 || Number(form.initial_count) > 24) e.initial_count = 'Enter a number from 1 to 24.';
    if (!form.more_label.trim()) e.more_label = 'Required.';
    if (!form.less_label.trim()) e.less_label = 'Required.';
    cards.forEach((c, i) => { if (!c.title.trim()) e[`card_${i}_title`] = 'Title is required.'; });
    return e;
  }
  const showErrors = (e) => {
    setErrors(e);
    const first = Object.keys(e)[0];
    const m = first?.match(/^card_(\d+)/); if (m) paging.gotoIndex('cards', Number(m[1]));
    return first;
  };

  async function onSubmit(ev) {
    ev.preventDefault();
    if (ro) return;
    const e = validate();
    if (Object.keys(e).length) {
      const first = showErrors(e);
      setTimeout(() => document.getElementById(`ae-${first}`)?.focus(), 0);
      toast.error('Please fix the highlighted fields.');
      return;
    }
    setSaving(true);
    try {
      const d = await api.saveAboutEco({ ...form, initial_count: Number(form.initial_count), cards });
      toast.success(d.message);
      apply(d);
    } catch (err) {
      if (err.errors) showErrors(err.errors);
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  const [from] = form ? paging.slice('cards', cards.length) : [0];

  return (
    <LoadState loading={loading} error={loadError} onRetry={load}>
      {form && (
        <form onSubmit={onSubmit} noValidate>
          <div className="ac-card ac-stack">
            <h3 className="ac-card-title">Section heading</h3>
            <Field id="ae-heading" label="Heading" required error={errors.heading}>
              <input id="ae-heading" className="ac-input" maxLength={200} disabled={ro} value={form.heading} onChange={setText('heading')} />
            </Field>
          </div>

          <div className="ac-card ac-stack">
            <h3 className="ac-card-title">Ecosystem cards</h3>
            <ul className="hd-links">
              {cards.slice(...paging.slice('cards', cards.length)).map((c, k) => {
                const i = from + k;
                return (
                  <li key={i} className={`jo-card${errors[`card_${i}_title`] || errors[`card_${i}_icon`] ? ' has-error' : ''}`}>
                    <div className="jo-card-top">
                      <IconPicker id={`ae-card_${i}_icon`} value={c.icon} disabled={ro} error={errors[`card_${i}_icon`]} onChange={(v) => patch(i, { icon: v })} />
                      <div className="hd-link-main">
                        <input id={`ae-card_${i}_title`} className="ac-input" aria-label="Title" placeholder="Title, e.g. Charitable Trust" maxLength={100} disabled={ro} value={c.title} onChange={(e) => patch(i, { title: e.target.value })} />
                        {errors[`card_${i}_title`] && <p className="ac-error" role="alert">{errors[`card_${i}_title`]}</p>}
                      </div>
                    </div>
                    <textarea className="ac-input ac-textarea" rows={4} aria-label="Description" placeholder="Short description" maxLength={400} disabled={ro} value={c.description} onChange={(e) => patch(i, { description: e.target.value })} />
                    <div className="ft-fields">
                      <input className="ac-input" aria-label="Button text" placeholder="Button text (empty = no button)" maxLength={60} disabled={ro} value={c.btn_label} onChange={(e) => patch(i, { btn_label: e.target.value })} />
                      <select className="ac-input ac-select" aria-label="Button opens page" disabled={ro} value={c.btn_page_key} onChange={(e) => patch(i, { btn_page_key: e.target.value })}>
                        {pages.map((p) => <option key={p.key} value={p.key}>{p.label}</option>)}
                      </select>
                    </div>
                    <input className="ac-input" aria-label="Custom link" placeholder="Custom link (optional, overrides the page), e.g. /contact?division=Charitable Trust Enquiry" maxLength={200} disabled={ro} value={c.btn_url || ''} onChange={(e) => patch(i, { btn_url: e.target.value })} />
                    {errors[`card_${i}_btn_url`] && <p className="ac-error" role="alert">{errors[`card_${i}_btn_url`]}</p>}
                    <label className="ac-switch hd-vis"><input type="checkbox" checked={c.visible} disabled={ro} onChange={(e) => patch(i, { visible: e.target.checked })} /><span>Visible</span></label>
                    <div className="hd-move">
                      <button type="button" className="ac-iconbtn" aria-label="Move up" disabled={ro || i === 0} onClick={() => move(i, -1)}><ArrowUp size={18} /></button>
                      <button type="button" className="ac-iconbtn" aria-label="Move down" disabled={ro || i === cards.length - 1} onClick={() => move(i, 1)}><ArrowDown size={18} /></button>
                      <button type="button" className="ac-iconbtn ac-iconbtn--danger" aria-label="Remove" disabled={ro} onClick={() => remove(i)}><Trash2 size={18} /></button>
                    </div>
                  </li>
                );
              })}
              {cards.length === 0 && <li className="ac-hint">No cards. The cards area is hidden on the website.</li>}
            </ul>
            {paging.bar('cards', cards.length)}
            {cards.length < maxCards ? (
              <button type="button" className="ft-add" disabled={ro} onClick={add}><Plus size={18} aria-hidden="true" />Add card</button>
            ) : <p className="ac-hint">You can add up to {maxCards} cards.</p>}
          </div>

          <div className="ac-card ac-stack">
            <h3 className="ac-card-title">Show more / Show less</h3>
            <div className="ac-grid">
              <Field id="ae-initial_count" label="Cards shown first" hint="The rest appear when a visitor taps the button." error={errors.initial_count}>
                <input id="ae-initial_count" className="ac-input" inputMode="numeric" maxLength={2} disabled={ro} value={form.initial_count} onChange={setText('initial_count')} />
              </Field>
              <Field id="ae-more_label" label="Button text: show more" required error={errors.more_label}>
                <input id="ae-more_label" className="ac-input" maxLength={40} disabled={ro} value={form.more_label} onChange={setText('more_label')} />
              </Field>
              <Field id="ae-less_label" label="Button text: show less" required error={errors.less_label}>
                <input id="ae-less_label" className="ac-input" maxLength={40} disabled={ro} value={form.less_label} onChange={setText('less_label')} />
              </Field>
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
