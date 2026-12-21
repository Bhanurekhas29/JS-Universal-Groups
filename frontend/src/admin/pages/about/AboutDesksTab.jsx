import { useCallback, useEffect, useState } from 'react';
import { ArrowUp, ArrowDown, Trash2, Plus } from 'lucide-react';
import { api } from '../../../services/api.js';
import { LoadState, Field } from '../../components/ui/Field.jsx';
import { useAuth } from '../../AuthContext.jsx';
import { canDo } from '../../permissions.js';
import { useToast } from '../../ToastContext.jsx';
import { DesksHeadingCard } from './AboutSectionTabs.jsx';
import { usePaging } from '../../components/ui/Pagination.jsx';

// Admin > Pages > About > Desks: the desk cards. Each card shows the number of its Header desk.
export default function AboutDesksTab() {
  const { admin } = useAuth();
  const toast = useToast();
  const ro = !canDo(admin, 'about', 'edit');
  const [form, setForm] = useState(null);
  const [cards, setCards] = useState([]);
  const [numbers, setNumbers] = useState({});
  const [maxCards, setMaxCards] = useState(40);
  const [snapshot, setSnapshot] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);
  const paging = usePaging();

  const apply = (d) => {
    const f = { initial_count: String(d.section.initial_count), more_label: d.section.more_label, less_label: d.section.less_label };
    setForm(f); setCards(d.cards); setSnapshot(JSON.stringify([f, d.cards])); setErrors({});
  };
  const load = useCallback(() => {
    setLoading(true);
    setLoadError('');
    api.aboutDesks().then((d) => { apply(d); setNumbers(d.numbers); setMaxCards(d.max_cards); }).catch((e) => setLoadError(e.message)).finally(() => setLoading(false));
  }, []);
  useEffect(load, [load]);

  const dirty = form && JSON.stringify([form, cards]) !== snapshot;
  const clearErr = (...keys) => setErrors((er) => { const n = { ...er }; keys.forEach((k) => delete n[k]); return n; });
  const resetCardErrors = () => setErrors((er) => Object.fromEntries(Object.entries(er).filter(([k]) => !k.startsWith('card_'))));
  const setText = (k) => (e) => { setForm((f) => ({ ...f, [k]: e.target.value })); clearErr(k); };

  const patch = (i, p) => { setCards((l) => l.map((c, n) => (n === i ? { ...c, ...p } : c))); clearErr(`card_${i}_title`); };
  const move = (i, d) => { setCards((l) => { const n = [...l]; const j = i + d; if (j < 0 || j >= n.length) return l; [n[i], n[j]] = [n[j], n[i]]; return n; }); resetCardErrors(); };
  const remove = (i) => { setCards((l) => l.filter((_, n) => n !== i)); resetCardErrors(); };
  const add = () => { paging.gotoLast('cards', cards.length + 1); setCards((l) => [...l, { label: '', title: '', description: '', desk: 'dubai', visible: true }]); resetCardErrors(); setTimeout(() => document.getElementById(`ad-card_${cards.length}_title`)?.focus(), 0); };

  function validate() {
    const e = {};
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
      setTimeout(() => document.getElementById(`ad-${first}`)?.focus(), 0);
      toast.error('Please fix the highlighted fields.');
      return;
    }
    setSaving(true);
    try {
      const d = await api.saveAboutDesks({ ...form, initial_count: Number(form.initial_count), cards });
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
        <>
        <DesksHeadingCard />
        <form onSubmit={onSubmit} noValidate>
          <div className="ac-card ac-stack">
            <h3 className="ac-card-title">Desk cards</h3>
            <p className="ac-hint">Each card shows the WhatsApp number of its desk from the Header page. Change the numbers there.</p>
            <ul className="hd-links">
              {cards.slice(...paging.slice('cards', cards.length)).map((c, k) => {
                const i = from + k;
                return (
                  <li key={i} className={`jo-card${errors[`card_${i}_title`] ? ' has-error' : ''}`}>
                    <input className="ac-input" aria-label="Small label" placeholder="Small label, e.g. United Arab Emirates" maxLength={80} disabled={ro} value={c.label} onChange={(e) => patch(i, { label: e.target.value })} />
                    <div>
                      <input id={`ad-card_${i}_title`} className="ac-input" aria-label="Title" placeholder="Title, e.g. Dubai Operations Desk" maxLength={120} disabled={ro} value={c.title} onChange={(e) => patch(i, { title: e.target.value })} />
                      {errors[`card_${i}_title`] && <p className="ac-error" role="alert">{errors[`card_${i}_title`]}</p>}
                    </div>
                    <textarea className="ac-input ac-textarea" rows={3} aria-label="Description" placeholder="Short description" maxLength={300} disabled={ro} value={c.description} onChange={(e) => patch(i, { description: e.target.value })} />
                    <Field id={`ad-card_${i}_desk`} label="Number comes from" hint={numbers[c.desk] ? `Shows ${numbers[c.desk]} (from the Header page).` : 'The Header page has no number for this desk, so the WhatsApp line stays hidden on the website.'}>
                      <select id={`ad-card_${i}_desk`} className="ac-input" disabled={ro} value={c.desk} onChange={(e) => patch(i, { desk: e.target.value })}>
                        <option value="dubai">Dubai desk</option>
                        <option value="india">India desk</option>
                      </select>
                    </Field>
                    <label className="ac-switch hd-vis"><input type="checkbox" checked={c.visible} disabled={ro} onChange={(e) => patch(i, { visible: e.target.checked })} /><span>Visible</span></label>
                    <div className="hd-move">
                      <button type="button" className="ac-iconbtn" aria-label="Move up" disabled={ro || i === 0} onClick={() => move(i, -1)}><ArrowUp size={18} /></button>
                      <button type="button" className="ac-iconbtn" aria-label="Move down" disabled={ro || i === cards.length - 1} onClick={() => move(i, 1)}><ArrowDown size={18} /></button>
                      <button type="button" className="ac-iconbtn ac-iconbtn--danger" aria-label="Remove" disabled={ro} onClick={() => remove(i)}><Trash2 size={18} /></button>
                    </div>
                  </li>
                );
              })}
              {cards.length === 0 && <li className="ac-hint">No cards. This section is hidden on the website.</li>}
            </ul>
            {paging.bar('cards', cards.length)}
            {cards.length < maxCards ? (
              <button type="button" className="ft-add" disabled={ro} onClick={add}><Plus size={18} aria-hidden="true" />Add desk card</button>
            ) : <p className="ac-hint">You can add up to {maxCards} cards.</p>}
          </div>

          <div className="ac-card ac-stack">
            <h3 className="ac-card-title">Show more / Show less</h3>
            <div className="ac-grid">
              <Field id="ad-initial_count" label="Cards shown first" hint="The rest appear when a visitor taps the button." error={errors.initial_count}>
                <input id="ad-initial_count" className="ac-input" inputMode="numeric" maxLength={2} disabled={ro} value={form.initial_count} onChange={setText('initial_count')} />
              </Field>
              <Field id="ad-more_label" label="Button text: show more" required error={errors.more_label}>
                <input id="ad-more_label" className="ac-input" maxLength={40} disabled={ro} value={form.more_label} onChange={setText('more_label')} />
              </Field>
              <Field id="ad-less_label" label="Button text: show less" required error={errors.less_label}>
                <input id="ad-less_label" className="ac-input" maxLength={40} disabled={ro} value={form.less_label} onChange={setText('less_label')} />
              </Field>
            </div>
          </div>

          {!ro ? (
            <div className="ac-savebar">
              <button type="submit" className="tb-btn ac-btn-auto" disabled={saving || !dirty}>{saving ? 'Saving…' : 'Save changes'}</button>
            </div>
          ) : <p className="ac-hint">You have view-only access to this page.</p>}
        </form>
        </>
      )}
    </LoadState>
  );
}
