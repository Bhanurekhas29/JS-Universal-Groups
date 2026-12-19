import { useCallback, useEffect, useState } from 'react';
import { ArrowUp, ArrowDown, Trash2, Plus } from 'lucide-react';
import { api } from '../../../services/api.js';
import { LoadState, Field } from '../../components/ui/Field.jsx';
import { useAuth } from '../../AuthContext.jsx';
import { canDo } from '../../permissions.js';
import { useToast } from '../../ToastContext.jsx';
import { usePaging } from '../../components/ui/Pagination.jsx';
import ImagePicker from '../home/ImagePicker.jsx';

const TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const MAX_BYTES = 2 * 1024 * 1024;
let uid = 0;

const toCard = (c) => ({ key: `c${uid++}`, id: c.id, image: c.image, file: null, remove_image: false, alt: c.alt, area: c.area, type: c.type, title: c.title, description: c.description, price: c.price, btn_label: c.btn_label, visible: c.visible });
const plain = (cards) => cards.map(({ file, ...rest }) => ({ ...rest, file: file ? file.name + file.size : '' }));
const checkImage = (f) => (!TYPES.includes(f.type) ? 'Card photo must be a JPG, PNG, WEBP or GIF image.' : f.size > MAX_BYTES ? 'Card photo must be 2 MB or smaller.' : '');

// Admin > Pages > Real Estate > Portfolio: heading, filter chips (made from the card types) and the property cards.
export default function PortfolioTab() {
  const { admin } = useAuth();
  const toast = useToast();
  const ro = !canDo(admin, 'real_estate', 'edit');
  const [form, setForm] = useState(null);
  const [cards, setCards] = useState([]);
  const [max, setMax] = useState(60);
  const [snapshot, setSnapshot] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);
  const paging = usePaging();

  const apply = (d) => {
    const s = d.section;
    const f = { heading: s.heading, subtitle: s.subtitle, all_label: s.all_label, initial_count: String(s.initial_count), more_label: s.more_label, less_label: s.less_label };
    const cs = d.cards.map(toCard);
    setForm(f); setCards(cs); setSnapshot(JSON.stringify([f, plain(cs)])); setErrors({});
  };
  const load = useCallback(() => {
    setLoading(true);
    setLoadError('');
    api.rePortfolio().then((d) => { apply(d); setMax(d.max_cards); }).catch((e) => setLoadError(e.message)).finally(() => setLoading(false));
  }, []);
  useEffect(load, [load]);

  const dirty = form && JSON.stringify([form, plain(cards)]) !== snapshot;
  const clearErr = (...keys) => setErrors((er) => { const n = { ...er }; keys.forEach((k) => delete n[k]); return n; });
  const resetCardErrors = () => setErrors((er) => Object.fromEntries(Object.entries(er).filter(([k]) => !k.startsWith('card_'))));
  const setText = (k) => (e) => { setForm((f) => ({ ...f, [k]: e.target.value })); clearErr(k); };
  const patch = (i, p) => { setCards((l) => l.map((c, n) => (n === i ? { ...c, ...p } : c))); clearErr(...['image', 'alt', 'area', 'type', 'title', 'description', 'price', 'btn_label'].map((f) => `card_${i}_${f}`)); };
  const move = (i, d) => { setCards((l) => { const n = [...l]; const j = i + d; if (j < 0 || j >= n.length) return l; [n[i], n[j]] = [n[j], n[i]]; return n; }); resetCardErrors(); };
  const remove = (i) => { setCards((l) => l.filter((_, n) => n !== i)); resetCardErrors(); };
  const add = () => {
    paging.gotoLast('cards', cards.length + 1);
    setCards((l) => [...l, toCard({ id: null, image: null, alt: '', area: 'Coimbatore', type: '', title: '', description: '', price: '', btn_label: '', visible: true })]);
    resetCardErrors();
    setTimeout(() => document.getElementById(`pf-card_${cards.length}_title`)?.focus(), 0);
  };

  function validate() {
    const e = {};
    if (!form.heading.trim()) e.heading = 'Heading is required.';
    if (!form.all_label.trim()) e.all_label = 'Required.';
    if (!/^\d+$/.test(form.initial_count) || Number(form.initial_count) < 1 || Number(form.initial_count) > 24) e.initial_count = 'Enter a number from 1 to 24.';
    if (!form.more_label.trim()) e.more_label = 'Required.';
    if (!form.less_label.trim()) e.less_label = 'Required.';
    cards.forEach((c, i) => {
      if (!c.title.trim()) e[`card_${i}_title`] = 'Title is required.';
      if (!c.type.trim()) e[`card_${i}_type`] = 'Type is required (it makes the filter chips).';
    });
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
      setTimeout(() => document.getElementById(`pf-${first}`)?.focus(), 0);
      toast.error('Please fix the highlighted fields.');
      return;
    }
    const fd = new FormData();
    ['heading', 'subtitle', 'all_label', 'initial_count', 'more_label', 'less_label'].forEach((k) => fd.append(k, form[k]));
    fd.append('cards', JSON.stringify(cards.map((c) => ({
      id: c.id, alt: c.alt, area: c.area, type: c.type, title: c.title, description: c.description, price: c.price, btn_label: c.btn_label, visible: c.visible, remove_image: c.remove_image && !c.file,
    }))));
    cards.forEach((c, i) => { if (c.file) fd.append(`card_image_${i}`, c.file); });
    setSaving(true);
    try {
      const d = await api.saveRePortfolio(fd);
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
  const types = [...new Set(cards.map((c) => c.type.trim()).filter(Boolean))];

  return (
    <LoadState loading={loading} error={loadError} onRetry={load}>
      {form && (
        <form onSubmit={onSubmit} noValidate>
          <div className="ac-card ac-stack">
            <h3 className="ac-card-title">Section text</h3>
            <Field id="pf-heading" label="Heading" required error={errors.heading}>
              <input id="pf-heading" className="ac-input" maxLength={200} disabled={ro} value={form.heading} onChange={setText('heading')} />
            </Field>
            <Field id="pf-subtitle" label="Subtitle" optional error={errors.subtitle}>
              <textarea id="pf-subtitle" className="ac-input ac-textarea" rows={3} maxLength={400} disabled={ro} value={form.subtitle} onChange={setText('subtitle')} />
            </Field>
            <Field id="pf-all_label" label="First filter chip (shows every card)" required error={errors.all_label}
              hint={types.length ? `The other chips are made from the card types: ${types.join(', ')}.` : 'The other chips are made from the card types.'}>
              <input id="pf-all_label" className="ac-input" maxLength={40} disabled={ro} value={form.all_label} onChange={setText('all_label')} />
            </Field>
          </div>

          <div className="ac-card ac-stack">
            <h3 className="ac-card-title">Property cards</h3>
            <p className="ac-hint">Card photo: landscape, about 11:5 (for example 1100 × 500), JPG, PNG or WEBP up to 2 MB. The card button scrolls to the Consultation Form.</p>
            <ul className="hd-links hm-slides">
              {cards.slice(...paging.slice('cards', cards.length)).map((c, k) => {
                const i = from + k;
                return (
                  <li key={c.key} className="hm-slide">
                    <ImagePicker label="Card photo" file={c.file} savedPath={c.image} removed={c.remove_image} error={errors[`card_${i}_image`]} ro={ro} canRemove
                      onPick={(f) => { const m = checkImage(f); if (m) setErrors((er) => ({ ...er, [`card_${i}_image`]: m })); else patch(i, { file: f, remove_image: false }); }}
                      onRemove={() => patch(i, { file: null, remove_image: true })}
                      onUndoRemove={() => patch(i, { remove_image: false })} />
                    <div className="hm-slide-fields">
                      <Field id={`pf-card_${i}_alt`} label="Picture description" optional error={errors[`card_${i}_alt`]} hint="Read aloud by screen readers.">
                        <input id={`pf-card_${i}_alt`} className="ac-input" maxLength={150} disabled={ro} value={c.alt} onChange={(e) => patch(i, { alt: e.target.value })} />
                      </Field>
                      <div className="ac-grid">
                        <Field id={`pf-card_${i}_area`} label="Area pill" optional error={errors[`card_${i}_area`]} hint="Small cream pill, e.g. Coimbatore.">
                          <input id={`pf-card_${i}_area`} className="ac-input" maxLength={40} disabled={ro} value={c.area} onChange={(e) => patch(i, { area: e.target.value })} />
                        </Field>
                        <Field id={`pf-card_${i}_type`} label="Type" required error={errors[`card_${i}_type`]} hint="Cards with the same type share one filter chip.">
                          <input id={`pf-card_${i}_type`} className="ac-input" maxLength={40} disabled={ro} value={c.type} onChange={(e) => patch(i, { type: e.target.value })} />
                        </Field>
                      </div>
                      <Field id={`pf-card_${i}_title`} label="Title" required error={errors[`card_${i}_title`]}>
                        <input id={`pf-card_${i}_title`} className="ac-input" maxLength={120} disabled={ro} value={c.title} onChange={(e) => patch(i, { title: e.target.value })} />
                      </Field>
                      <Field id={`pf-card_${i}_description`} label="Description" optional error={errors[`card_${i}_description`]}>
                        <textarea id={`pf-card_${i}_description`} className="ac-input ac-textarea" rows={3} maxLength={300} disabled={ro} value={c.description} onChange={(e) => patch(i, { description: e.target.value })} />
                      </Field>
                      <div className="ac-grid">
                        <Field id={`pf-card_${i}_price`} label="Price text" optional error={errors[`card_${i}_price`]} hint="For example: From INR 85L">
                          <input id={`pf-card_${i}_price`} className="ac-input" maxLength={60} disabled={ro} value={c.price} onChange={(e) => patch(i, { price: e.target.value })} />
                        </Field>
                        <Field id={`pf-card_${i}_btn_label`} label="Button label" optional error={errors[`card_${i}_btn_label`]} hint="Leave empty for no button.">
                          <input id={`pf-card_${i}_btn_label`} className="ac-input" maxLength={40} disabled={ro} value={c.btn_label} onChange={(e) => patch(i, { btn_label: e.target.value })} />
                        </Field>
                      </div>
                      <label className="ac-switch hd-vis">
                        <input type="checkbox" checked={c.visible} disabled={ro} onChange={(e) => patch(i, { visible: e.target.checked })} />
                        <span>Visible on the website</span>
                      </label>
                      <div className="hd-move hm-slide-actions">
                        <button type="button" className="ac-iconbtn" aria-label="Move card up" disabled={ro || i === 0} onClick={() => move(i, -1)}><ArrowUp size={18} /></button>
                        <button type="button" className="ac-iconbtn" aria-label="Move card down" disabled={ro || i === cards.length - 1} onClick={() => move(i, 1)}><ArrowDown size={18} /></button>
                        <button type="button" className="ac-iconbtn ac-iconbtn--danger" aria-label="Remove card" disabled={ro} onClick={() => remove(i)}><Trash2 size={18} /></button>
                      </div>
                    </div>
                  </li>
                );
              })}
              {cards.length === 0 && <li className="ac-hint">No cards. The cards area is hidden on the website.</li>}
            </ul>
            {paging.bar('cards', cards.length)}
            {cards.length < max ? (
              <button type="button" className="ft-add" disabled={ro} onClick={add}><Plus size={18} aria-hidden="true" />Add card</button>
            ) : <p className="ac-hint">You can add up to {max} cards.</p>}
          </div>

          <div className="ac-card ac-stack">
            <h3 className="ac-card-title">Show more / Show less</h3>
            <div className="ac-grid">
              <Field id="pf-initial_count" label="Cards shown first" hint="The rest appear when a visitor taps the button." error={errors.initial_count}>
                <input id="pf-initial_count" className="ac-input" inputMode="numeric" maxLength={2} disabled={ro} value={form.initial_count} onChange={setText('initial_count')} />
              </Field>
              <Field id="pf-more_label" label="Button text: show more" required error={errors.more_label}>
                <input id="pf-more_label" className="ac-input" maxLength={40} disabled={ro} value={form.more_label} onChange={setText('more_label')} />
              </Field>
              <Field id="pf-less_label" label="Button text: show less" required error={errors.less_label}>
                <input id="pf-less_label" className="ac-input" maxLength={40} disabled={ro} value={form.less_label} onChange={setText('less_label')} />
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
