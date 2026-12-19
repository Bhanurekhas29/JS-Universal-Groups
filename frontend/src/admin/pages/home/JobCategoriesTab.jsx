import { useCallback, useEffect, useState } from 'react';
import { ArrowUp, ArrowDown, Trash2, Plus } from 'lucide-react';
import { api } from '../../../services/api.js';
import { LoadState, Field } from '../../components/ui/Field.jsx';
import { useAuth } from '../../AuthContext.jsx';
import { canDo } from '../../permissions.js';
import { useToast } from '../../ToastContext.jsx';
import { usePaging } from '../../components/ui/Pagination.jsx';
import { JOB_ICONS, JOB_ICON_KEYS, JobIcon } from '../../../config/jobIcons.jsx';
import ImagePicker from './ImagePicker.jsx';

const CUSTOM = '__custom';
const URL_RE = /^(https?:\/\/\S+|\/[A-Za-z0-9/_\-.?=&#%]*)$/i;
const TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const checkImage = (f) => (!TYPES.includes(f.type) ? 'Background image must be a JPG, PNG, WEBP or GIF image.' : f.size > 2 * 1024 * 1024 ? 'Background image must be 2 MB or smaller.' : '');

// Icon button that opens a grid of ready icons.
export function IconPicker({ id, value, onChange, disabled, error }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="jc-iconpick">
      <button type="button" id={id} className="jc-iconbtn" disabled={disabled} aria-expanded={open} aria-label={`Icon: ${JOB_ICONS[value]?.label || 'none'}. Change icon`} onClick={() => setOpen((o) => !o)}>
        <JobIcon name={value} size={24} />
      </button>
      {open && (
        <div className="jc-icongrid" role="listbox" aria-label="Choose an icon">
          {JOB_ICON_KEYS.map((k) => (
            <button type="button" key={k} role="option" aria-selected={k === value} title={JOB_ICONS[k].label} aria-label={JOB_ICONS[k].label} className={k === value ? 'is-on' : ''}
              onClick={() => { onChange(k); setOpen(false); }}>
              <JobIcon name={k} size={22} />
            </button>
          ))}
        </div>
      )}
      {error && <p className="ac-error" role="alert">{error}</p>}
    </div>
  );
}

// Admin > Pages > Home > Job Categories: the "In-Demand Job Categories" section.
export default function JobCategoriesTab() {
  const { admin } = useAuth();
  const toast = useToast();
  const ro = !canDo(admin, 'home', 'edit');
  const [form, setForm] = useState(null);
  const [cards, setCards] = useState([]);
  const [bg, setBg] = useState({ saved: null, file: null, removed: false });
  const [pages, setPages] = useState([]);
  const [max, setMax] = useState(60);
  const [snapshot, setSnapshot] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);
  const paging = usePaging();

  const snap = (f, c, b) => JSON.stringify([f, c, { saved: b.saved, file: b.file ? b.file.name + b.file.size : '', removed: b.removed }]);
  const apply = (d) => {
    const s = d.section;
    const f = { heading: s.heading, paragraph: s.paragraph, link: s.link, initial_count: String(s.initial_count), more_label: s.more_label, less_label: s.less_label };
    const b = { saved: s.bg_image, file: null, removed: false };
    setForm(f); setCards(d.cards); setBg(b); setSnapshot(snap(f, d.cards, b)); setErrors({});
  };
  const load = useCallback(() => {
    setLoading(true);
    setLoadError('');
    api.jobCategories().then((d) => { apply(d); setPages(d.pages); setMax(d.max_cards); }).catch((e) => setLoadError(e.message)).finally(() => setLoading(false));
  }, []);
  useEffect(load, [load]);

  const dirty = form && snap(form, cards, bg) !== snapshot;
  const clearErr = (...keys) => setErrors((er) => { const n = { ...er }; keys.forEach((k) => delete n[k]); return n; });
  const resetCardErrors = () => setErrors((er) => Object.fromEntries(Object.entries(er).filter(([k]) => !k.startsWith('card_'))));
  const setText = (k) => (e) => { setForm((f) => ({ ...f, [k]: e.target.value })); clearErr(k); };
  const setLink = (p) => { setForm((f) => ({ ...f, link: { ...f.link, ...p } })); clearErr('link_label', 'link_target'); };
  const patch = (i, p) => { setCards((l) => l.map((c, n) => (n === i ? { ...c, ...p } : c))); clearErr(`card_${i}_title`, `card_${i}_description`, `card_${i}_icon`); };
  const move = (i, dir) => { setCards((l) => { const n = [...l]; const j = i + dir; if (j < 0 || j >= n.length) return l; [n[i], n[j]] = [n[j], n[i]]; return n; }); resetCardErrors(); };
  const remove = (i) => { setCards((l) => l.filter((_, n) => n !== i)); resetCardErrors(); };
  const add = () => { paging.gotoLast('cards', cards.length + 1); setCards((l) => [...l, { icon: 'briefcase', title: '', description: '', visible: true }]); resetCardErrors(); setTimeout(() => document.getElementById(`jc-card_${cards.length}_title`)?.focus(), 0); };

  function validate() {
    const e = {};
    if (!form.heading.trim()) e.heading = 'Heading is required.';
    const l = form.link;
    if (l.enabled) {
      if (!l.label.trim()) e.link_label = 'Button text is required while the button is on.';
      if (l.target_type === 'custom' && !URL_RE.test(l.url.trim())) e.link_target = 'Enter a full web address starting with https:// (or a path like /about).';
    }
    if (!/^\d+$/.test(String(form.initial_count)) || Number(form.initial_count) < 1 || Number(form.initial_count) > 24) e.initial_count = 'Enter a number from 1 to 24.';
    if (!form.more_label.trim()) e.more_label = 'Required.';
    if (!form.less_label.trim()) e.less_label = 'Required.';
    cards.forEach((c, i) => { if (!c.title.trim()) e[`card_${i}_title`] = 'Title is required.'; });
    return e;
  }
  const showErrors = (e) => {
    setErrors(e);
    const first = Object.keys(e)[0];
    const m = first?.match(/^card_(\d+)/);
    if (m) paging.gotoIndex('cards', Number(m[1]));
    return first;
  };

  async function onSubmit(ev) {
    ev.preventDefault();
    if (ro) return;
    const e = validate();
    if (Object.keys(e).length) {
      const first = showErrors(e);
      setTimeout(() => document.getElementById(`jc-${first}`)?.focus(), 0);
      toast.error('Please fix the highlighted fields.');
      return;
    }
    const fd = new FormData();
    fd.append('data', JSON.stringify({
      heading: form.heading, paragraph: form.paragraph, link: form.link, initial_count: Number(form.initial_count), more_label: form.more_label, less_label: form.less_label,
      remove_bg: bg.removed && !bg.file, cards,
    }));
    if (bg.file) fd.append('bg_image', bg.file);
    setSaving(true);
    try {
      const d = await api.saveJobCategories(fd);
      toast.success(d.message);
      apply(d);
    } catch (err) {
      if (err.errors) showErrors(err.errors);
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
            <h3 className="ac-card-title">Section text and button</h3>
            <Field id="jc-heading" label="Heading" required error={errors.heading}>
              <input id="jc-heading" className="ac-input" maxLength={200} disabled={ro} value={form.heading} onChange={setText('heading')} />
            </Field>
            <Field id="jc-paragraph" label="Paragraph" optional error={errors.paragraph}>
              <textarea id="jc-paragraph" className="ac-input ac-textarea" rows={3} maxLength={400} disabled={ro} value={form.paragraph} onChange={setText('paragraph')} />
            </Field>
            <div className="hm-btn">
              <h4 className="ft-sub">Button on the right of the heading</h4>
              <label className="ac-switch">
                <input type="checkbox" checked={form.link.enabled} disabled={ro} onChange={(e) => setLink({ enabled: e.target.checked })} />
                <span>Show this button</span>
              </label>
              <div className="ac-grid">
                <Field id="jc-link_label" label="Button text" required={form.link.enabled} error={errors.link_label}>
                  <input id="jc-link_label" className="ac-input" maxLength={60} disabled={ro} value={form.link.label} onChange={(e) => setLink({ label: e.target.value })} />
                </Field>
                <Field id="jc-link_target" label="Opens" error={errors.link_target}>
                  <select id="jc-link_target" className="ac-input ac-select" disabled={ro} value={form.link.target_type === 'custom' ? CUSTOM : form.link.page_key}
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
            <div className="hm-btn">
              <h4 className="ft-sub">Background photo</h4>
              <ImagePicker label="Background photo" file={bg.file} savedPath={bg.saved} removed={bg.removed} error={errors.bg_image} ro={ro} canRemove
                onPick={(f) => { const m = checkImage(f); if (m) setErrors((er) => ({ ...er, bg_image: m })); else { clearErr('bg_image'); setBg((b) => ({ ...b, file: f, removed: false })); } }}
                onRemove={() => setBg((b) => ({ ...b, file: null, removed: true }))}
                onUndoRemove={() => setBg((b) => ({ ...b, removed: false }))} />
            </div>
          </div>

          <div className="ac-card ac-stack">
            <h3 className="ac-card-title">Job category cards</h3>
            <div className="ac-grid">
              <Field id="jc-initial_count" label="Cards shown first" hint="The rest appear when a visitor taps the button below the cards." error={errors.initial_count}>
                <input id="jc-initial_count" className="ac-input" inputMode="numeric" maxLength={2} disabled={ro} value={form.initial_count} onChange={setText('initial_count')} />
              </Field>
              <Field id="jc-more_label" label="Button text: show more" required error={errors.more_label}>
                <input id="jc-more_label" className="ac-input" maxLength={40} disabled={ro} value={form.more_label} onChange={setText('more_label')} />
              </Field>
              <Field id="jc-less_label" label="Button text: show less" required error={errors.less_label}>
                <input id="jc-less_label" className="ac-input" maxLength={40} disabled={ro} value={form.less_label} onChange={setText('less_label')} />
              </Field>
            </div>
            <ul className="hd-links">
              {cards.slice(...paging.slice('cards', cards.length)).map((c, k) => {
                const i = paging.slice('cards', cards.length)[0] + k;
                return (
                  <li key={i} className={`jc-row${errors[`card_${i}_title`] || errors[`card_${i}_description`] || errors[`card_${i}_icon`] ? ' has-error' : ''}`}>
                    <IconPicker id={`jc-card_${i}_icon`} value={c.icon} disabled={ro} error={errors[`card_${i}_icon`]} onChange={(v) => patch(i, { icon: v })} />
                    <div className="hd-link-main ft-fields">
                      <div>
                        <input id={`jc-card_${i}_title`} className="ac-input" aria-label="Title" placeholder="Title, e.g. Drivers" maxLength={100} disabled={ro} value={c.title} onChange={(e) => patch(i, { title: e.target.value })} />
                        {errors[`card_${i}_title`] && <p className="ac-error" role="alert">{errors[`card_${i}_title`]}</p>}
                      </div>
                      <div>
                        <input id={`jc-card_${i}_description`} className="ac-input" aria-label="Short description" placeholder="Short description" maxLength={250} disabled={ro} value={c.description} onChange={(e) => patch(i, { description: e.target.value })} />
                        {errors[`card_${i}_description`] && <p className="ac-error" role="alert">{errors[`card_${i}_description`]}</p>}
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
                );
              })}
              {cards.length === 0 && <li className="ac-hint">No cards. The cards area is hidden on the website.</li>}
            </ul>
            {paging.bar('cards', cards.length)}
            {cards.length < max ? (
              <button type="button" className="ft-add" disabled={ro} onClick={add}><Plus size={18} aria-hidden="true" />Add category</button>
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
