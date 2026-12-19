import { useCallback, useEffect, useState } from 'react';
import { ArrowUp, ArrowDown, Trash2, Plus } from 'lucide-react';
import { api } from '../../../services/api.js';
import { LoadState, Field } from '../../components/ui/Field.jsx';
import { useAuth } from '../../AuthContext.jsx';
import { canDo } from '../../permissions.js';
import { useToast } from '../../ToastContext.jsx';
import ImagePicker from './ImagePicker.jsx';

const CUSTOM = '__custom';
const TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const MAX_BYTES = 2 * 1024 * 1024;
const URL_RE = /^(https?:\/\/\S+|\/[A-Za-z0-9/_\-.?=&#%]*)$/i;
let uid = 0;

const toCard = (c) => ({ key: `c${uid++}`, id: c.id, image: c.image, file: null, remove_image: false, alt: c.alt, label: c.label, title: c.title, description: c.description, btn_label: c.btn_label, target_type: c.target_type, page_key: c.page_key || 'home', url: c.url, side_text: c.side_text, visible: c.visible });
const plain = (cards) => cards.map(({ file, ...rest }) => ({ ...rest, file: file ? file.name + file.size : '' }));
const checkImage = (f, label) => (!TYPES.includes(f.type) ? `${label} must be a JPG, PNG, WEBP or GIF image.` : f.size > MAX_BYTES ? `${label} must be 2 MB or smaller.` : '');

export default function DivisionsTab() {
  const { admin } = useAuth();
  const toast = useToast();
  const ro = !canDo(admin, 'home', 'edit');
  const [form, setForm] = useState(null);
  const [bg, setBg] = useState({ saved: null, file: null, removed: false });
  const [cards, setCards] = useState([]);
  const [pages, setPages] = useState([]);
  const [max, setMax] = useState(6);
  const [snapshot, setSnapshot] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);

  const apply = (d) => {
    const cs = d.cards.map(toCard);
    const f = { heading: d.section.heading, paragraph: d.section.paragraph };
    const b = { saved: d.section.bg_image, file: null, removed: false };
    setForm(f); setBg(b); setCards(cs);
    setSnapshot(JSON.stringify([f, { saved: b.saved, file: '', removed: false }, plain(cs)]));
    setErrors({});
  };
  const load = useCallback(() => {
    setLoading(true);
    setLoadError('');
    api.divisions().then((d) => { apply(d); setPages(d.pages); setMax(d.max_cards); }).catch((e) => setLoadError(e.message)).finally(() => setLoading(false));
  }, []);
  useEffect(load, [load]);

  const dirty = form && JSON.stringify([form, { saved: bg.saved, file: bg.file ? bg.file.name + bg.file.size : '', removed: bg.removed }, plain(cards)]) !== snapshot;
  const clearErr = (...keys) => setErrors((er) => { const n = { ...er }; keys.forEach((k) => delete n[k]); return n; });
  const resetCardErrors = () => setErrors((er) => Object.fromEntries(Object.entries(er).filter(([k]) => !k.startsWith('card_'))));
  const setText = (k) => (e) => { setForm((f) => ({ ...f, [k]: e.target.value })); clearErr(k); };
  const patch = (i, p) => { setCards((l) => l.map((c, n) => (n === i ? { ...c, ...p } : c))); clearErr(...['image', 'alt', 'label', 'title', 'description', 'btn_label', 'target', 'side_text'].map((f) => `card_${i}_${f}`)); };
  const move = (i, dir) => { setCards((l) => { const n = [...l]; const j = i + dir; if (j < 0 || j >= n.length) return l; [n[i], n[j]] = [n[j], n[i]]; return n; }); resetCardErrors(); };
  const remove = (i) => { setCards((l) => l.filter((_, n) => n !== i)); resetCardErrors(); };
  const add = () => { setCards((l) => [...l, toCard({ id: null, image: null, alt: '', label: '', title: '', description: '', btn_label: '', target_type: 'page', page_key: 'home', url: '', side_text: '', visible: true })]); resetCardErrors(); };

  function validate() {
    const e = {};
    if (!form.heading.trim()) e.heading = 'Heading is required.';
    cards.forEach((c, i) => {
      if (!c.title.trim()) e[`card_${i}_title`] = 'Title is required.';
      if (c.btn_label.trim() && c.target_type === 'custom' && !URL_RE.test(c.url.trim())) e[`card_${i}_target`] = 'Enter a full web address starting with https:// (or a path like /about).';
    });
    return e;
  }

  async function onSubmit(ev) {
    ev.preventDefault();
    if (ro) return;
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) {
      const first = Object.keys(e)[0];
      setTimeout(() => document.getElementById(`dv-${first}`)?.focus(), 0);
      toast.error('Please fix the highlighted fields.');
      return;
    }
    const fd = new FormData();
    fd.append('heading', form.heading);
    fd.append('paragraph', form.paragraph);
    if (bg.file) fd.append('bg_image', bg.file);
    else if (bg.removed) fd.append('remove_bg', '1');
    fd.append('cards', JSON.stringify(cards.map((c) => ({
      id: c.id, alt: c.alt, label: c.label, title: c.title, description: c.description, btn_label: c.btn_label,
      target_type: c.target_type, page_key: c.page_key, url: c.url, side_text: c.side_text, visible: c.visible, remove_image: c.remove_image && !c.file,
    }))));
    cards.forEach((c, i) => { if (c.file) fd.append(`card_image_${i}`, c.file); });
    setSaving(true);
    try {
      const d = await api.saveDivisions(fd);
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
            <h3 className="ac-card-title">Section text and background</h3>
            <Field id="dv-heading" label="Heading" required error={errors.heading}>
              <input id="dv-heading" className="ac-input" maxLength={200} disabled={ro} value={form.heading} onChange={setText('heading')} />
            </Field>
            <Field id="dv-paragraph" label="Paragraph" optional error={errors.paragraph}>
              <textarea id="dv-paragraph" className="ac-input ac-textarea" rows={3} maxLength={400} disabled={ro} value={form.paragraph} onChange={setText('paragraph')} />
            </Field>
            <div>
              <p className="ac-label-row"><strong>Background photo</strong> <span className="ac-opt">(optional)</span></p>
              <p className="ac-hint">Shown faded behind the section. Wide image, about 1920 × 900. Without one, the section has a plain light background.</p>
              <ImagePicker label="Background photo" file={bg.file} savedPath={bg.saved} removed={bg.removed} error={errors.bg_image} ro={ro} canRemove
                onPick={(f) => { const m = checkImage(f, 'Background image'); if (m) setErrors((er) => ({ ...er, bg_image: m })); else { clearErr('bg_image'); setBg((b) => ({ ...b, file: f, removed: false })); } }}
                onRemove={() => setBg((b) => ({ ...b, file: null, removed: true }))}
                onUndoRemove={() => setBg((b) => ({ ...b, removed: false }))} />
            </div>
          </div>

          <div className="ac-card ac-stack">
            <h3 className="ac-card-title">Division cards</h3>
            <p className="ac-hint">Card photo: landscape, about 3:2 (for example 1200 × 800), JPG, PNG or WEBP up to 2 MB. A card without a photo shows no picture area.</p>
            <ul className="hd-links hm-slides">
              {cards.map((c, i) => (
                <li key={c.key} className="hm-slide">
                  <ImagePicker label="Card photo" file={c.file} savedPath={c.image} removed={c.remove_image} error={errors[`card_${i}_image`]} ro={ro} canRemove
                    onPick={(f) => { const m = checkImage(f, 'Card image'); if (m) setErrors((er) => ({ ...er, [`card_${i}_image`]: m })); else patch(i, { file: f, remove_image: false }); }}
                    onRemove={() => patch(i, { file: null, remove_image: true })}
                    onUndoRemove={() => patch(i, { remove_image: false })} />
                  <div className="hm-slide-fields">
                    <Field id={`dv-card_${i}_alt`} label="Picture description" optional error={errors[`card_${i}_alt`]} hint="Read aloud by screen readers.">
                      <input id={`dv-card_${i}_alt`} className="ac-input" maxLength={150} disabled={ro} value={c.alt} onChange={(e) => patch(i, { alt: e.target.value })} />
                    </Field>
                    <Field id={`dv-card_${i}_label`} label="Small label" optional error={errors[`card_${i}_label`]} hint="Shown in capitals above the title.">
                      <input id={`dv-card_${i}_label`} className="ac-input" maxLength={100} disabled={ro} value={c.label} onChange={(e) => patch(i, { label: e.target.value })} />
                    </Field>
                    <Field id={`dv-card_${i}_title`} label="Title" required error={errors[`card_${i}_title`]}>
                      <input id={`dv-card_${i}_title`} className="ac-input" maxLength={120} disabled={ro} value={c.title} onChange={(e) => patch(i, { title: e.target.value })} />
                    </Field>
                    <Field id={`dv-card_${i}_description`} label="Description" optional error={errors[`card_${i}_description`]}>
                      <textarea id={`dv-card_${i}_description`} className="ac-input ac-textarea" rows={4} maxLength={400} disabled={ro} value={c.description} onChange={(e) => patch(i, { description: e.target.value })} />
                    </Field>
                    <div className="ac-grid">
                      <Field id={`dv-card_${i}_btn_label`} label="Button label" optional error={errors[`card_${i}_btn_label`]} hint="Leave empty for no button.">
                        <input id={`dv-card_${i}_btn_label`} className="ac-input" maxLength={40} disabled={ro} value={c.btn_label} onChange={(e) => patch(i, { btn_label: e.target.value })} />
                      </Field>
                      <Field id={`dv-card_${i}_target`} label="Button opens" error={errors[`card_${i}_target`]}>
                        <select id={`dv-card_${i}_target`} className="ac-input ac-select" disabled={ro} value={c.target_type === 'custom' ? CUSTOM : c.page_key}
                          onChange={(e) => (e.target.value === CUSTOM ? patch(i, { target_type: 'custom' }) : patch(i, { target_type: 'page', page_key: e.target.value }))}>
                          {pages.map((p) => <option key={p.key} value={p.key}>{p.label}</option>)}
                          <option value={CUSTOM}>Custom link…</option>
                        </select>
                        {c.target_type === 'custom' && (
                          <input className="ac-input ft-url" aria-label="Custom link address" placeholder="https://example.com" autoCapitalize="none" maxLength={300} disabled={ro} value={c.url} onChange={(e) => patch(i, { url: e.target.value })} />
                        )}
                      </Field>
                    </div>
                    <Field id={`dv-card_${i}_side_text`} label="Text beside the button" optional error={errors[`card_${i}_side_text`]}>
                      <input id={`dv-card_${i}_side_text`} className="ac-input" maxLength={60} disabled={ro} value={c.side_text} onChange={(e) => patch(i, { side_text: e.target.value })} />
                    </Field>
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
              ))}
              {cards.length === 0 && <li className="ac-hint">No cards. The cards area is hidden on the website.</li>}
            </ul>
            {cards.length < max ? (
              <button type="button" className="ft-add" disabled={ro} onClick={add}><Plus size={18} aria-hidden="true" />Add card</button>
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
