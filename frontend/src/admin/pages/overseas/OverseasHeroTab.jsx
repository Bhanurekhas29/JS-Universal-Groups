import { useCallback, useEffect, useState } from 'react';
import { api } from '../../../services/api.js';
import { LoadState, Field } from '../../components/ui/Field.jsx';
import { useAuth } from '../../AuthContext.jsx';
import { canDo } from '../../permissions.js';
import { useToast } from '../../ToastContext.jsx';
import ImagePicker from '../home/ImagePicker.jsx';

const TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const checkImage = (f, label) => (!TYPES.includes(f.type) ? `${label} must be a JPG, PNG, WEBP or GIF image.` : f.size > 2 * 1024 * 1024 ? `${label} must be 2 MB or smaller.` : '');

// Admin > Pages > Overseas Jobs > Hero: pill, heading, paragraph, two WhatsApp buttons and two photos.
export default function OverseasHeroTab() {
  const { admin } = useAuth();
  const toast = useToast();
  const ro = !canDo(admin, 'overseas_jobs', 'edit');
  const [form, setForm] = useState(null);
  const [photos, setPhotos] = useState([]);
  const [desks, setDesks] = useState({});
  const [snapshot, setSnapshot] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);

  const snap = (f, p) => JSON.stringify([f, p.map((x) => [x.saved, x.alt, x.file ? x.file.name + x.file.size : ''])]);
  const apply = (h) => {
    const f = { pill: h.pill, heading: h.heading, paragraph: h.paragraph, dubai: h.dubai, india: h.india };
    const p = h.images.map((i) => ({ saved: i.path, alt: i.alt, file: null }));
    setForm(f); setPhotos(p); setSnapshot(snap(f, p)); setErrors({});
  };
  const load = useCallback(() => {
    setLoading(true);
    setLoadError('');
    api.overseasHero().then((d) => { apply(d.hero); setDesks(d.desks); }).catch((e) => setLoadError(e.message)).finally(() => setLoading(false));
  }, []);
  useEffect(load, [load]);

  const dirty = form && snap(form, photos) !== snapshot;
  const clearErr = (...keys) => setErrors((er) => { const n = { ...er }; keys.forEach((k) => delete n[k]); return n; });
  const setText = (k) => (e) => { setForm((f) => ({ ...f, [k]: e.target.value })); clearErr(k); };
  const setBtn = (key, p) => { setForm((f) => ({ ...f, [key]: { ...f[key], ...p } })); clearErr(`${key}_label`); };
  const setPhoto = (i, p) => setPhotos((l) => l.map((x, n) => (n === i ? { ...x, ...p } : x)));

  function validate() {
    const e = {};
    if (!form.heading.trim()) e.heading = 'Heading is required.';
    ['dubai', 'india'].forEach((k) => { if (form[k].enabled && !form[k].label.trim()) e[`${k}_label`] = 'Button text is required while the button is on.'; });
    return e;
  }

  async function onSubmit(ev) {
    ev.preventDefault();
    if (ro) return;
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) {
      setTimeout(() => document.getElementById(`oh-${Object.keys(e)[0]}`)?.focus(), 0);
      toast.error('Please fix the highlighted fields.');
      return;
    }
    const fd = new FormData();
    fd.append('data', JSON.stringify({ ...form, alts: photos.map((p) => p.alt) }));
    photos.forEach((p, i) => { if (p.file) fd.append(`image_${i + 1}`, p.file); });
    setSaving(true);
    try {
      const d = await api.saveOverseasHero(fd);
      toast.success(d.message);
      apply(d.hero);
    } catch (err) {
      if (err.errors) setErrors(err.errors);
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  const wa = (key, title) => (
    <div className="hm-btn">
      <h4 className="ft-sub">{title}</h4>
      <label className="ac-switch">
        <input type="checkbox" checked={form[key].enabled} disabled={ro} onChange={(e) => setBtn(key, { enabled: e.target.checked })} />
        <span>Show this button</span>
      </label>
      <Field id={`oh-${key}_label`} label="Button text" required={form[key].enabled} error={errors[`${key}_label`]}
        hint={desks[key] ? `Opens WhatsApp with ${desks[key]} (from the Header page).` : 'The Header page has no number for this desk, so the button stays hidden on the website until you add one.'}>
        <input id={`oh-${key}_label`} className="ac-input" maxLength={60} disabled={ro} value={form[key].label} onChange={(e) => setBtn(key, { label: e.target.value })} />
      </Field>
    </div>
  );

  return (
    <LoadState loading={loading} error={loadError} onRetry={load}>
      {form && (
        <form onSubmit={onSubmit} noValidate>
          <div className="ac-card ac-stack">
            <h3 className="ac-card-title">Hero text</h3>
            <Field id="oh-pill" label="Gold pill text" optional error={errors.pill}>
              <input id="oh-pill" className="ac-input" maxLength={80} disabled={ro} value={form.pill} onChange={setText('pill')} />
            </Field>
            <Field id="oh-heading" label="Heading" required error={errors.heading} hint="The main heading of the Overseas Jobs page.">
              <input id="oh-heading" className="ac-input" maxLength={200} disabled={ro} value={form.heading} onChange={setText('heading')} />
            </Field>
            <Field id="oh-paragraph" label="Paragraph" optional error={errors.paragraph}>
              <textarea id="oh-paragraph" className="ac-input ac-textarea" rows={4} maxLength={500} disabled={ro} value={form.paragraph} onChange={setText('paragraph')} />
            </Field>
          </div>

          <div className="ac-card ac-stack">
            <h3 className="ac-card-title">WhatsApp buttons</h3>
            {wa('dubai', 'Dubai button')}
            {wa('india', 'India button')}
          </div>

          <div className="ac-card ac-stack">
            <h3 className="ac-card-title">Photos</h3>
            <p className="ac-hint">Two photos are shown side by side. JPG, PNG, WEBP or GIF, up to 2 MB each.</p>
            {photos.map((p, i) => (
              <div className="hm-btn" key={i}>
                <h4 className="ft-sub">Photo {i + 1}</h4>
                <ImagePicker label={`Photo ${i + 1}`} file={p.file} savedPath={p.saved} removed={false} error={errors[`image_${i + 1}`]} ro={ro}
                  onPick={(f) => { const m = checkImage(f, `Photo ${i + 1}`); if (m) setErrors((er) => ({ ...er, [`image_${i + 1}`]: m })); else { clearErr(`image_${i + 1}`); setPhoto(i, { file: f }); } }} />
                <Field id={`oh-alt_${i + 1}`} label="Photo description" optional error={errors[`alt_${i + 1}`]} hint="Read aloud by screen readers and used by search engines.">
                  <input id={`oh-alt_${i + 1}`} className="ac-input" maxLength={150} disabled={ro} value={p.alt} onChange={(e) => { setPhoto(i, { alt: e.target.value }); clearErr(`alt_${i + 1}`); }} />
                </Field>
              </div>
            ))}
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
