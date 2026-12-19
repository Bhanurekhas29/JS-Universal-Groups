import { useCallback, useEffect, useRef, useState } from 'react';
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
const TEXT_FIELDS = ['heading', 'subtitle', 'count_label', 'all_label', 'empty_text', 'initial_count', 'more_label', 'less_label'];

// Admin > Pages > Overseas Jobs > Job Opportunities: texts, country filter list and the job category cards.
export default function JobOpportunitiesTab() {
  const { admin } = useAuth();
  const toast = useToast();
  const ro = !canDo(admin, 'overseas_jobs', 'edit');
  const [form, setForm] = useState(null);
  const [countries, setCountries] = useState([]);
  const [cards, setCards] = useState([]);
  const [bg, setBg] = useState({ saved: null, file: null, removed: false });
  const [max, setMax] = useState({ cards: 60, countries: 30 });
  const [snapshot, setSnapshot] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);
  const paging = usePaging();
  const nextKey = useRef(1);

  const snap = (f, c, k, b) => JSON.stringify([f, c, k, { saved: b.saved, file: b.file ? b.file.name + b.file.size : '', removed: b.removed }]);
  const apply = (d) => {
    const s = d.section;
    const f = {}; TEXT_FIELDS.forEach((k) => { f[k] = String(s[k] ?? ''); });
    const cs = d.countries.map((c) => ({ key: String(c.id), name: c.name, visible: c.visible }));
    const ks = d.cards.map((c) => ({ ...c, countries: c.countries.map(String) }));
    const b = { saved: s.bg_image, file: null, removed: false };
    setForm(f); setCountries(cs); setCards(ks); setBg(b); setSnapshot(snap(f, cs, ks, b)); setErrors({});
  };
  const load = useCallback(() => {
    setLoading(true);
    setLoadError('');
    api.jobOpps().then((d) => { apply(d); setMax({ cards: d.max_cards, countries: d.max_countries }); }).catch((e) => setLoadError(e.message)).finally(() => setLoading(false));
  }, []);
  useEffect(load, [load]);

  const dirty = form && snap(form, countries, cards, bg) !== snapshot;
  const clearErr = (...keys) => setErrors((er) => { const n = { ...er }; keys.forEach((k) => delete n[k]); return n; });
  const resetErrors = (prefix) => setErrors((er) => Object.fromEntries(Object.entries(er).filter(([k]) => !k.startsWith(prefix))));
  const setText = (k) => (e) => { setForm((f) => ({ ...f, [k]: e.target.value })); clearErr(k); };

  // Countries
  const patchC = (i, p) => { setCountries((l) => l.map((c, n) => (n === i ? { ...c, ...p } : c))); clearErr(`country_${i}_name`); };
  const moveC = (i, d) => { setCountries((l) => { const n = [...l]; const j = i + d; if (j < 0 || j >= n.length) return l; [n[i], n[j]] = [n[j], n[i]]; return n; }); resetErrors('country_'); };
  const removeC = (i) => {
    const key = countries[i].key;
    setCountries((l) => l.filter((_, n) => n !== i));
    setCards((l) => l.map((c) => ({ ...c, countries: c.countries.filter((k) => k !== key) })));
    resetErrors('country_');
  };
  const addC = () => { paging.gotoLast('countries', countries.length + 1); setCountries((l) => [...l, { key: `new-${nextKey.current++}`, name: '', visible: true }]); resetErrors('country_'); setTimeout(() => document.getElementById(`jo-country_${countries.length}_name`)?.focus(), 0); };

  // Cards
  const patchK = (i, p) => { setCards((l) => l.map((c, n) => (n === i ? { ...c, ...p } : c))); clearErr(`card_${i}_title`, `card_${i}_icon`); };
  const toggleCountry = (i, key) => setCards((l) => l.map((c, n) => (n !== i ? c : { ...c, countries: c.countries.includes(key) ? c.countries.filter((k) => k !== key) : [...c.countries, key] })));
  const moveK = (i, d) => { setCards((l) => { const n = [...l]; const j = i + d; if (j < 0 || j >= n.length) return l; [n[i], n[j]] = [n[j], n[i]]; return n; }); resetErrors('card_'); };
  const removeK = (i) => { setCards((l) => l.filter((_, n) => n !== i)); resetErrors('card_'); };
  const addK = () => { paging.gotoLast('cards', cards.length + 1); setCards((l) => [...l, { icon: 'briefcase', tag: '', title: '', description: '', btn_label: '', visible: true, countries: [] }]); resetErrors('card_'); setTimeout(() => document.getElementById(`jo-card_${cards.length}_title`)?.focus(), 0); };

  function validate() {
    const e = {};
    if (!form.heading.trim()) e.heading = 'Heading is required.';
    if (!form.all_label.trim()) e.all_label = 'Required.';
    if (!/^\d+$/.test(form.initial_count) || Number(form.initial_count) < 1 || Number(form.initial_count) > 24) e.initial_count = 'Enter a number from 1 to 24.';
    if (!form.more_label.trim()) e.more_label = 'Required.';
    if (!form.less_label.trim()) e.less_label = 'Required.';
    countries.forEach((c, i) => { if (!c.name.trim()) e[`country_${i}_name`] = 'Country name is required.'; });
    cards.forEach((c, i) => { if (!c.title.trim()) e[`card_${i}_title`] = 'Title is required.'; });
    return e;
  }
  const showErrors = (e) => {
    setErrors(e);
    const first = Object.keys(e)[0];
    const mc = first?.match(/^country_(\d+)/); if (mc) paging.gotoIndex('countries', Number(mc[1]));
    const mk = first?.match(/^card_(\d+)/); if (mk) paging.gotoIndex('cards', Number(mk[1]));
    return first;
  };

  async function onSubmit(ev) {
    ev.preventDefault();
    if (ro) return;
    const e = validate();
    if (Object.keys(e).length) {
      const first = showErrors(e);
      setTimeout(() => document.getElementById(`jo-${first}`)?.focus(), 0);
      toast.error('Please fix the highlighted fields.');
      return;
    }
    const fd = new FormData();
    fd.append('data', JSON.stringify({ ...form, initial_count: Number(form.initial_count), remove_bg: bg.removed && !bg.file, countries, cards }));
    if (bg.file) fd.append('bg_image', bg.file);
    setSaving(true);
    try {
      const d = await api.saveJobOpps(fd);
      toast.success(d.message);
      apply(d);
    } catch (err) {
      if (err.errors) showErrors(err.errors);
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  const rowMove = (i, len, move, remove) => (
    <div className="hd-move">
      <button type="button" className="ac-iconbtn" aria-label="Move up" disabled={ro || i === 0} onClick={() => move(i, -1)}><ArrowUp size={18} /></button>
      <button type="button" className="ac-iconbtn" aria-label="Move down" disabled={ro || i === len - 1} onClick={() => move(i, 1)}><ArrowDown size={18} /></button>
      <button type="button" className="ac-iconbtn ac-iconbtn--danger" aria-label="Remove" disabled={ro} onClick={() => remove(i)}><Trash2 size={18} /></button>
    </div>
  );

  return (
    <LoadState loading={loading} error={loadError} onRetry={load}>
      {form && (
        <form onSubmit={onSubmit} noValidate>
          <div className="ac-card ac-stack">
            <h3 className="ac-card-title">Section text</h3>
            <Field id="jo-heading" label="Heading" required error={errors.heading}>
              <input id="jo-heading" className="ac-input" maxLength={200} disabled={ro} value={form.heading} onChange={setText('heading')} />
            </Field>
            <Field id="jo-subtitle" label="Line under the heading" optional error={errors.subtitle}>
              <input id="jo-subtitle" className="ac-input" maxLength={300} disabled={ro} value={form.subtitle} onChange={setText('subtitle')} />
            </Field>
            <div className="ac-grid">
              <Field id="jo-count_label" label="Counter text" optional error={errors.count_label} hint="Use {count} where the number goes, e.g. Showing {count} categories.">
                <input id="jo-count_label" className="ac-input" maxLength={80} disabled={ro} value={form.count_label} onChange={setText('count_label')} />
              </Field>
              <Field id="jo-all_label" label="“All” filter button" required error={errors.all_label}>
                <input id="jo-all_label" className="ac-input" maxLength={40} disabled={ro} value={form.all_label} onChange={setText('all_label')} />
              </Field>
            </div>
            <Field id="jo-empty_text" label="Message when a country has no categories" optional error={errors.empty_text}>
              <input id="jo-empty_text" className="ac-input" maxLength={150} disabled={ro} value={form.empty_text} onChange={setText('empty_text')} />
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
            <h3 className="ac-card-title">Countries (filter buttons)</h3>
            <p className="ac-hint">These are the filter buttons. Hide a country to remove it from the filter and from every card without losing it.</p>
            <ul className="hd-links">
              {countries.slice(...paging.slice('countries', countries.length)).map((c, k) => {
                const i = paging.slice('countries', countries.length)[0] + k;
                return (
                  <li key={c.key} className={errors[`country_${i}_name`] ? 'has-error' : ''}>
                    <div className="hd-link-main">
                      <input id={`jo-country_${i}_name`} className="ac-input" aria-label="Country name" placeholder="Country name" maxLength={80} disabled={ro} value={c.name} onChange={(e) => patchC(i, { name: e.target.value })} />
                      {errors[`country_${i}_name`] && <p className="ac-error" role="alert">{errors[`country_${i}_name`]}</p>}
                    </div>
                    <label className="ac-switch hd-vis"><input type="checkbox" checked={c.visible} disabled={ro} onChange={(e) => patchC(i, { visible: e.target.checked })} /><span>Visible</span></label>
                    {rowMove(i, countries.length, moveC, removeC)}
                  </li>
                );
              })}
              {countries.length === 0 && <li className="ac-hint">No countries yet.</li>}
            </ul>
            {paging.bar('countries', countries.length)}
            {countries.length < max.countries ? (
              <button type="button" className="ft-add" disabled={ro} onClick={addC}><Plus size={18} aria-hidden="true" />Add country</button>
            ) : <p className="ac-hint">You can add up to {max.countries} countries.</p>}
          </div>

          <div className="ac-card ac-stack">
            <h3 className="ac-card-title">Job category cards</h3>
            <div className="ac-grid">
              <Field id="jo-initial_count" label="Cards shown first" hint="The rest appear when a visitor taps the button below the cards." error={errors.initial_count}>
                <input id="jo-initial_count" className="ac-input" inputMode="numeric" maxLength={2} disabled={ro} value={form.initial_count} onChange={setText('initial_count')} />
              </Field>
              <Field id="jo-more_label" label="Button text: show more" required error={errors.more_label}>
                <input id="jo-more_label" className="ac-input" maxLength={40} disabled={ro} value={form.more_label} onChange={setText('more_label')} />
              </Field>
              <Field id="jo-less_label" label="Button text: show less" required error={errors.less_label}>
                <input id="jo-less_label" className="ac-input" maxLength={40} disabled={ro} value={form.less_label} onChange={setText('less_label')} />
              </Field>
            </div>
            <ul className="hd-links">
              {cards.slice(...paging.slice('cards', cards.length)).map((c, k) => {
                const i = paging.slice('cards', cards.length)[0] + k;
                return (
                  <li key={i} className={`jo-card${errors[`card_${i}_title`] || errors[`card_${i}_icon`] ? ' has-error' : ''}`}>
                    <div className="jo-card-top">
                      <IconPicker id={`jo-card_${i}_icon`} value={c.icon} disabled={ro} error={errors[`card_${i}_icon`]} onChange={(v) => patchK(i, { icon: v })} />
                      <div className="hd-link-main ft-fields">
                        <div>
                          <input id={`jo-card_${i}_title`} className="ac-input" aria-label="Title" placeholder="Title, e.g. Drivers" maxLength={100} disabled={ro} value={c.title} onChange={(e) => patchK(i, { title: e.target.value })} />
                          {errors[`card_${i}_title`] && <p className="ac-error" role="alert">{errors[`card_${i}_title`]}</p>}
                        </div>
                        <input className="ac-input" aria-label="Small tag" placeholder="Tag, e.g. Logistics" maxLength={40} disabled={ro} value={c.tag} onChange={(e) => patchK(i, { tag: e.target.value })} />
                      </div>
                    </div>
                    <textarea className="ac-input ac-textarea" rows={3} aria-label="Description" placeholder="Short description" maxLength={300} disabled={ro} value={c.description} onChange={(e) => patchK(i, { description: e.target.value })} />
                    <input className="ac-input" aria-label="Enquire button text" placeholder="Button text, e.g. Enquire for Drivers" maxLength={60} disabled={ro} value={c.btn_label} onChange={(e) => patchK(i, { btn_label: e.target.value })} />
                    <fieldset className="jo-countries">
                      <legend>Available in</legend>
                      {countries.length === 0 && <span className="ac-hint">Add countries above first.</span>}
                      {countries.map((co) => (
                        <button type="button" key={co.key} className={`jo-pick${c.countries.includes(co.key) ? ' is-on' : ''}`} aria-pressed={c.countries.includes(co.key)} disabled={ro} onClick={() => toggleCountry(i, co.key)}>
                          {co.name || 'New country'}
                        </button>
                      ))}
                    </fieldset>
                    <label className="ac-switch hd-vis"><input type="checkbox" checked={c.visible} disabled={ro} onChange={(e) => patchK(i, { visible: e.target.checked })} /><span>Visible</span></label>
                    {rowMove(i, cards.length, moveK, removeK)}
                  </li>
                );
              })}
              {cards.length === 0 && <li className="ac-hint">No cards. The cards area is hidden on the website.</li>}
            </ul>
            {paging.bar('cards', cards.length)}
            {cards.length < max.cards ? (
              <button type="button" className="ft-add" disabled={ro} onClick={addK}><Plus size={18} aria-hidden="true" />Add category</button>
            ) : <p className="ac-hint">You can add up to {max.cards} cards.</p>}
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
