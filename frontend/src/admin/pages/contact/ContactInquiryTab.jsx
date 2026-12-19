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
const checkImage = (f) => (!TYPES.includes(f.type) ? 'Background image must be a JPG, PNG, WEBP or GIF image.' : f.size > 2 * 1024 * 1024 ? 'Background image must be 2 MB or smaller.' : '');
const ICONS = [['phone', 'Phone'], ['chat', 'Chat bubble'], ['mail', 'Envelope']];
const TEXT_KEYS = ['dubai_title', 'dubai_icon', 'dubai_text', 'dubai_btn', 'india_title', 'india_icon', 'india_text', 'india_btn', 'email_label', 'heading', 'subtitle', 'name_label', 'name_hint', 'phone_label', 'phone_hint', 'email_field_label', 'email_hint', 'division_label', 'message_label', 'message_hint', 'btn_label', 'success_title', 'success_text', 'again_label'];
const REQUIRED = ['dubai_title', 'india_title', 'email_label', 'heading', 'name_label', 'phone_label', 'email_field_label', 'division_label', 'btn_label', 'success_title', 'again_label'];

// Admin > Pages > Contact > Enquiry: desk cards, email card, the form texts, the Division choices and the background image.
export default function ContactInquiryTab() {
  const { admin } = useAuth();
  const toast = useToast();
  const ro = !canDo(admin, 'contact', 'edit');
  const [form, setForm] = useState(null);
  const [divs, setDivs] = useState([]);
  const [bg, setBg] = useState({ saved: null, file: null, removed: false });
  const [header, setHeader] = useState({});
  const [maxDivs, setMaxDivs] = useState(30);
  const [snapshot, setSnapshot] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);
  const paging = usePaging();

  const snap = (f, d, b) => JSON.stringify([f, d, b.saved, b.file ? b.file.name + b.file.size : '', b.removed]);
  const apply = (d) => {
    const f = Object.fromEntries(TEXT_KEYS.map((k) => [k, d.section[k]]));
    const b = { saved: d.section.bg_image, file: null, removed: false };
    setForm(f); setDivs(d.divisions); setBg(b); setSnapshot(snap(f, d.divisions, b)); setErrors({});
  };
  const load = useCallback(() => {
    setLoading(true);
    setLoadError('');
    api.contactInquiry().then((d) => { apply(d); setHeader(d.header); setMaxDivs(d.max_divisions); }).catch((e) => setLoadError(e.message)).finally(() => setLoading(false));
  }, []);
  useEffect(load, [load]);

  const dirty = form && snap(form, divs, bg) !== snapshot;
  const clearErr = (...k) => setErrors((er) => { const n = { ...er }; k.forEach((x) => delete n[x]); return n; });
  const setText = (k) => (e) => { setForm((f) => ({ ...f, [k]: e.target.value })); clearErr(k); };
  const patchDiv = (i, p) => { setDivs((l) => l.map((d, n) => (n === i ? { ...d, ...p } : d))); clearErr(`division_${i}_label`, 'divisions'); };
  const resetDivErrors = () => setErrors((er) => Object.fromEntries(Object.entries(er).filter(([k]) => !k.startsWith('division'))));
  const moveDiv = (i, d) => { setDivs((l) => { const n = [...l]; const j = i + d; if (j < 0 || j >= n.length) return l; [n[i], n[j]] = [n[j], n[i]]; return n; }); resetDivErrors(); };
  const removeDiv = (i) => { setDivs((l) => l.filter((_, n) => n !== i)); resetDivErrors(); };
  const addDiv = () => { paging.gotoLast('divs', divs.length + 1); setDivs((l) => [...l, { label: '', visible: true }]); resetDivErrors(); setTimeout(() => document.getElementById(`ci-division_${divs.length}_label`)?.focus(), 0); };

  const showErrors = (e) => {
    setErrors(e);
    const first = Object.keys(e)[0];
    const m = first?.match(/^division_(\d+)/); if (m) paging.gotoIndex('divs', Number(m[1]));
    return first;
  };

  async function onSubmit(ev) {
    ev.preventDefault();
    if (ro) return;
    const e = {};
    REQUIRED.forEach((k) => { if (!form[k].trim()) e[k] = 'Required.'; });
    divs.forEach((d, i) => { if (!d.label.trim()) e[`division_${i}_label`] = 'Name is required.'; });
    if (!divs.some((d) => d.visible)) e.divisions = 'Keep at least one Division choice visible, so the form can be sent.';
    if (Object.keys(e).length) {
      const first = showErrors(e);
      setTimeout(() => document.getElementById(`ci-${first}`)?.focus(), 0);
      toast.error('Please fix the highlighted fields.');
      return;
    }
    const fd = new FormData();
    fd.append('data', JSON.stringify({ ...form, divisions: divs, remove_bg: bg.removed && !bg.file }));
    if (bg.file) fd.append('bg_image', bg.file);
    setSaving(true);
    try {
      const d = await api.saveContactInquiry(fd);
      toast.success(d.message);
      apply(d);
    } catch (err) {
      if (err.errors) showErrors(err.errors);
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  const text = (k, label, opts = {}) => (
    <Field id={`ci-${k}`} label={label} required={REQUIRED.includes(k)} optional={!REQUIRED.includes(k)} error={errors[k]} hint={opts.hint}>
      {opts.area
        ? <textarea id={`ci-${k}`} className="ac-input ac-textarea" rows={3} disabled={ro} value={form[k]} onChange={setText(k)} />
        : <input id={`ci-${k}`} className="ac-input" disabled={ro} value={form[k]} onChange={setText(k)} />}
    </Field>
  );
  const icon = (k, label) => (
    <Field id={`ci-${k}`} label={label}>
      <select id={`ci-${k}`} className="ac-input ac-select" disabled={ro} value={form[k]} onChange={setText(k)}>
        {ICONS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
    </Field>
  );
  const [from] = form ? paging.slice('divs', divs.length) : [0];

  return (
    <LoadState loading={loading} error={loadError} onRetry={load}>
      {form && (
        <form onSubmit={onSubmit} noValidate>
          <div className="ac-card ac-stack">
            <h3 className="ac-card-title">Dubai desk card</h3>
            <p className="ac-hint">The number{header.dubai ? ` (${header.dubai})` : ''} and the WhatsApp link come from the Header page.</p>
            {text('dubai_title', 'Title')}
            {icon('dubai_icon', 'Small icon (top right)')}
            {text('dubai_text', 'Description', { area: true })}
            {text('dubai_btn', 'Button text', { hint: 'Leave empty for no button.' })}
          </div>
          <div className="ac-card ac-stack">
            <h3 className="ac-card-title">India desk card</h3>
            <p className="ac-hint">The number{header.india ? ` (${header.india})` : ''} and the WhatsApp link come from the Header page.</p>
            {text('india_title', 'Title')}
            {icon('india_icon', 'Small icon (top right)')}
            {text('india_text', 'Description', { area: true })}
            {text('india_btn', 'Button text', { hint: 'Leave empty for no button.' })}
          </div>
          <div className="ac-card ac-stack">
            <h3 className="ac-card-title">Email card</h3>
            <p className="ac-hint">{header.email ? `Shows ${header.email} (from the Header page). ` : 'The Header page has no email, so the address stays hidden. '}Tapping it opens the mail app.</p>
            {text('email_label', 'Label')}
          </div>

          <div className="ac-card ac-stack">
            <h3 className="ac-card-title">Form texts</h3>
            {text('heading', 'Heading')}
            {text('subtitle', 'Subtitle', { area: true })}
            <div className="ac-grid">
              {text('name_label', 'Full name: label')}
              {text('name_hint', 'Full name: placeholder')}
              {text('phone_label', 'Phone: label')}
              {text('phone_hint', 'Phone: placeholder')}
              {text('email_field_label', 'Email: label')}
              {text('email_hint', 'Email: placeholder')}
              {text('division_label', 'Division: label')}
              {text('message_label', 'Message: label')}
            </div>
            {text('message_hint', 'Message: placeholder', { area: true })}
            {text('btn_label', 'Submit button text')}
            <div className="ac-grid">
              {text('success_title', 'Thank-you title')}
              {text('again_label', 'Thank-you button text')}
            </div>
            {text('success_text', 'Thank-you text', { area: true })}
          </div>

          <div className="ac-card ac-stack">
            <h3 className="ac-card-title">Division choices</h3>
            <p className="ac-hint">The choices in the Division dropdown. Old enquiries keep the name they were sent with.</p>
            {errors.divisions && <p className="ac-error" role="alert">{errors.divisions}</p>}
            <ul className="hd-links">
              {divs.slice(...paging.slice('divs', divs.length)).map((d, k) => {
                const i = from + k;
                return (
                  <li key={i} className={`hd-link${errors[`division_${i}_label`] ? ' has-error' : ''}`}>
                    <div className="hd-link-main">
                      <input id={`ci-division_${i}_label`} className="ac-input" aria-label="Choice name" maxLength={150} disabled={ro} value={d.label} onChange={(e) => patchDiv(i, { label: e.target.value })} />
                      {errors[`division_${i}_label`] && <p className="ac-error" role="alert">{errors[`division_${i}_label`]}</p>}
                    </div>
                    <label className="ac-switch hd-vis"><input type="checkbox" checked={d.visible} disabled={ro} onChange={(e) => patchDiv(i, { visible: e.target.checked })} /><span>Visible</span></label>
                    <div className="hd-move">
                      <button type="button" className="ac-iconbtn" aria-label="Move up" disabled={ro || i === 0} onClick={() => moveDiv(i, -1)}><ArrowUp size={18} /></button>
                      <button type="button" className="ac-iconbtn" aria-label="Move down" disabled={ro || i === divs.length - 1} onClick={() => moveDiv(i, 1)}><ArrowDown size={18} /></button>
                      <button type="button" className="ac-iconbtn ac-iconbtn--danger" aria-label="Remove" disabled={ro} onClick={() => removeDiv(i)}><Trash2 size={18} /></button>
                    </div>
                  </li>
                );
              })}
            </ul>
            {paging.bar('divs', divs.length)}
            {divs.length < maxDivs ? (
              <button type="button" className="ft-add" disabled={ro} onClick={addDiv}><Plus size={18} aria-hidden="true" />Add choice</button>
            ) : <p className="ac-hint">You can add up to {maxDivs} choices.</p>}
          </div>

          <div className="ac-card ac-stack">
            <h3 className="ac-card-title">Background image</h3>
            <p className="ac-hint">A wide image behind the cards, about 1920 × 1000, JPG, PNG, WEBP or GIF, up to 2 MB. Use only images you are licensed to publish (no stock-photo watermarks). Without one, the section has a soft plain background.</p>
            <ImagePicker label="Background image" file={bg.file} savedPath={bg.saved} removed={bg.removed} error={errors.bg_image} ro={ro} canRemove
              onPick={(f) => { const m = checkImage(f); if (m) setErrors((er) => ({ ...er, bg_image: m })); else { clearErr('bg_image'); setBg((b) => ({ ...b, file: f, removed: false })); } }}
              onRemove={() => setBg((b) => ({ ...b, file: null, removed: true }))}
              onUndoRemove={() => setBg((b) => ({ ...b, removed: false }))} />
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
