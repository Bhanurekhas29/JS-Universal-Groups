import { useCallback, useEffect, useState } from 'react';
import { ArrowUp, ArrowDown, Trash2, Plus } from 'lucide-react';
import { api } from '../../../services/api.js';
import { LoadState, Field } from '../../components/ui/Field.jsx';
import { useAuth } from '../../AuthContext.jsx';
import { canDo } from '../../permissions.js';
import { useToast } from '../../ToastContext.jsx';
import { usePaging } from '../../components/ui/Pagination.jsx';

const CUSTOM = '__custom';
const URL_RE = /^(https?:\/\/\S+|\/[A-Za-z0-9/_\-.?=&#%]*)$/i;

// Admin > Pages > Home > Destinations: the "Target European Destinations" section.
export default function DestinationsTab() {
  const { admin } = useAuth();
  const toast = useToast();
  const ro = !canDo(admin, 'home', 'edit');
  const [form, setForm] = useState(null);
  const [cards, setCards] = useState([]);
  const [pages, setPages] = useState([]);
  const [max, setMax] = useState(12);
  const [snapshot, setSnapshot] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);
  const paging = usePaging();

  const apply = (d) => {
    const f = { heading: d.section.heading, paragraph: d.section.paragraph, link: d.section.link, initial_count: String(d.section.initial_count), more_label: d.section.more_label, less_label: d.section.less_label };
    setForm(f);
    setCards(d.cards);
    setSnapshot(JSON.stringify([f, d.cards]));
    setErrors({});
  };
  const load = useCallback(() => {
    setLoading(true);
    setLoadError('');
    api.targetDestinations().then((d) => { apply(d); setPages(d.pages); setMax(d.max_cards); }).catch((e) => setLoadError(e.message)).finally(() => setLoading(false));
  }, []);
  useEffect(load, [load]);

  const dirty = form && JSON.stringify([form, cards]) !== snapshot;
  const clearErr = (...keys) => setErrors((er) => { const n = { ...er }; keys.forEach((k) => delete n[k]); return n; });
  const resetCardErrors = () => setErrors((er) => Object.fromEntries(Object.entries(er).filter(([k]) => !k.startsWith('card_'))));
  const setText = (k) => (e) => { setForm((f) => ({ ...f, [k]: e.target.value })); clearErr(k); };
  const setLink = (p) => { setForm((f) => ({ ...f, link: { ...f.link, ...p } })); clearErr('link_label', 'link_target'); };
  const patch = (i, p) => { setCards((l) => l.map((c, n) => (n === i ? { ...c, ...p } : c))); clearErr(`card_${i}_country`, `card_${i}_roles`); };
  const move = (i, dir) => { setCards((l) => { const n = [...l]; const j = i + dir; if (j < 0 || j >= n.length) return l; [n[i], n[j]] = [n[j], n[i]]; return n; }); resetCardErrors(); };
  const remove = (i) => { setCards((l) => l.filter((_, n) => n !== i)); resetCardErrors(); };
  const add = () => { paging.gotoLast('cards', cards.length + 1); setCards((l) => [...l, { country: '', roles: '', visible: true }]); resetCardErrors(); setTimeout(() => document.getElementById(`ds-card_${cards.length}_country`)?.focus(), 0); };

  function validate() {
    const e = {};
    if (!form.heading.trim()) e.heading = 'Heading is required.';
    const l = form.link;
    if (l.enabled) {
      if (!l.label.trim()) e.link_label = 'Link label is required while the link is on.';
      if (l.target_type === 'custom' && !URL_RE.test(l.url.trim())) e.link_target = 'Enter a full web address starting with https:// (or a path like /about).';
    }
    if (!/^\d+$/.test(String(form.initial_count)) || Number(form.initial_count) < 1 || Number(form.initial_count) > 24) e.initial_count = 'Enter a number from 1 to 24.';
    if (!form.more_label.trim()) e.more_label = 'Required.';
    if (!form.less_label.trim()) e.less_label = 'Required.';
    cards.forEach((c, i) => { if (!c.country.trim()) e[`card_${i}_country`] = 'Country name is required.'; });
    return e;
  }

  async function onSubmit(ev) {
    ev.preventDefault();
    if (ro) return;
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) {
      const first = Object.keys(e)[0];
      const m = first.match(/^card_(\d+)/);
      if (m) paging.gotoIndex('cards', Number(m[1]));
      setTimeout(() => document.getElementById(`ds-${first}`)?.focus(), 0);
      toast.error('Please fix the highlighted fields.');
      return;
    }
    setSaving(true);
    try {
      const d = await api.saveTargetDestinations({ heading: form.heading, paragraph: form.paragraph, link: form.link, initial_count: Number(form.initial_count), more_label: form.more_label, less_label: form.less_label, cards });
      toast.success(d.message);
      apply(d);
    } catch (err) {
      if (err.errors) { setErrors(err.errors); const m = Object.keys(err.errors)[0]?.match(/^card_(\d+)/); if (m) paging.gotoIndex('cards', Number(m[1])); }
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
            <h3 className="ac-card-title">Section text and link</h3>
            <Field id="ds-heading" label="Heading" required error={errors.heading}>
              <input id="ds-heading" className="ac-input" maxLength={200} disabled={ro} value={form.heading} onChange={setText('heading')} />
            </Field>
            <Field id="ds-paragraph" label="Paragraph" optional error={errors.paragraph}>
              <textarea id="ds-paragraph" className="ac-input ac-textarea" rows={3} maxLength={400} disabled={ro} value={form.paragraph} onChange={setText('paragraph')} />
            </Field>
            <div className="hm-btn">
              <h4 className="ft-sub">Link on the right of the heading</h4>
              <label className="ac-switch">
                <input type="checkbox" checked={form.link.enabled} disabled={ro} onChange={(e) => setLink({ enabled: e.target.checked })} />
                <span>Show this link</span>
              </label>
              <div className="ac-grid">
                <Field id="ds-link_label" label="Link label" required={form.link.enabled} error={errors.link_label}>
                  <input id="ds-link_label" className="ac-input" maxLength={60} disabled={ro} value={form.link.label} onChange={(e) => setLink({ label: e.target.value })} />
                </Field>
                <Field id="ds-link_target" label="Opens" error={errors.link_target}>
                  <select id="ds-link_target" className="ac-input ac-select" disabled={ro} value={form.link.target_type === 'custom' ? CUSTOM : form.link.page_key}
                    onChange={(e) => (e.target.value === CUSTOM ? setLink({ target_type: 'custom' }) : setLink({ target_type: 'page', page_key: e.target.value }))}>
                    {pages.map((p) => <option key={p.key} value={p.key}>{p.label}</option>)}
                    <option value={CUSTOM}>Custom link…</option>
                  </select>
                  {form.link.target_type === 'custom' && (
                    <input className="ac-input ft-url" aria-label="Custom link address" placeholder="https://example.com" autoCapitalize="none" maxLength={300} disabled={ro} value={form.link.url} onChange={(e) => setLink({ url: e.target.value })} />
                  )}
                </Field>
              </div>
            </div>
          </div>

          <div className="ac-card ac-stack">
            <h3 className="ac-card-title">Country cards</h3>
            <div className="ac-grid">
              <Field id="ds-initial_count" label="Cards shown first" hint="The rest appear when a visitor taps the button below the cards." error={errors.initial_count}>
                <input id="ds-initial_count" className="ac-input" inputMode="numeric" maxLength={2} disabled={ro} value={form.initial_count} onChange={setText('initial_count')} />
              </Field>
              <Field id="ds-more_label" label="Button text: show more" required error={errors.more_label}>
                <input id="ds-more_label" className="ac-input" maxLength={40} disabled={ro} value={form.more_label} onChange={setText('more_label')} />
              </Field>
              <Field id="ds-less_label" label="Button text: show less" required error={errors.less_label}>
                <input id="ds-less_label" className="ac-input" maxLength={40} disabled={ro} value={form.less_label} onChange={setText('less_label')} />
              </Field>
            </div>
            <p className="ac-hint">Each card shows a country and the kinds of roles available there. This list is separate from the countries listed in the footer.</p>
            <ul className="hd-links">
              {cards.slice(...paging.slice('cards', cards.length)).map((c, k) => { const i = paging.slice('cards', cards.length)[0] + k; return (
                <li key={i} className={errors[`card_${i}_country`] || errors[`card_${i}_roles`] ? 'has-error' : ''}>
                  <div className="hd-link-main ft-fields">
                    <div>
                      <input id={`ds-card_${i}_country`} className="ac-input" aria-label="Country name" placeholder="Country" maxLength={80} disabled={ro} value={c.country} onChange={(e) => patch(i, { country: e.target.value })} />
                      {errors[`card_${i}_country`] && <p className="ac-error" role="alert">{errors[`card_${i}_country`]}</p>}
                    </div>
                    <div>
                      <input id={`ds-card_${i}_roles`} className="ac-input" aria-label="Roles" placeholder="Roles, e.g. Logistics, Manufacturing & Drivers" maxLength={150} disabled={ro} value={c.roles} onChange={(e) => patch(i, { roles: e.target.value })} />
                      {errors[`card_${i}_roles`] && <p className="ac-error" role="alert">{errors[`card_${i}_roles`]}</p>}
                    </div>
                  </div>
                  <label className="ac-switch hd-vis">
                    <input type="checkbox" checked={c.visible} disabled={ro} onChange={(e) => patch(i, { visible: e.target.checked })} />
                    <span>Visible</span>
                  </label>
                  <div className="hd-move">
                    <button type="button" className="ac-iconbtn" aria-label="Move up" disabled={ro || i === 0} onClick={() => move(i, -1)}><ArrowUp size={18} /></button>
                    <button type="button" className="ac-iconbtn" aria-label="Move down" disabled={ro || i === cards.length - 1} onClick={() => move(i, 1)}><ArrowDown size={18} /></button>
                    <button type="button" className="ac-iconbtn ac-iconbtn--danger" aria-label="Remove" disabled={ro} onClick={() => remove(i)}><Trash2 size={18} /></button>
                  </div>
                </li>
              ); })}
              {cards.length === 0 && <li className="ac-hint">No cards. The cards area is hidden on the website.</li>}
            </ul>
            {paging.bar('cards', cards.length)}
            {cards.length < max ? (
              <button type="button" className="ft-add" disabled={ro} onClick={add}><Plus size={18} aria-hidden="true" />Add country</button>
            ) : <p className="ac-hint">You can add up to {max} cards.</p>}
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
