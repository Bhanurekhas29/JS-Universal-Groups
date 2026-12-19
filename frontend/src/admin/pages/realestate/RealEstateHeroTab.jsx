import { useCallback, useEffect, useState } from 'react';
import { api } from '../../../services/api.js';
import { LoadState, Field } from '../../components/ui/Field.jsx';
import { useAuth } from '../../AuthContext.jsx';
import { canDo } from '../../permissions.js';
import { useToast } from '../../ToastContext.jsx';
import ImagePicker from '../home/ImagePicker.jsx';

const TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const checkImage = (f, label) => (!TYPES.includes(f.type) ? `${label} must be a JPG, PNG, WEBP or GIF image.` : f.size > 2 * 1024 * 1024 ? `${label} must be 2 MB or smaller.` : '');
const TEXTS = ['eyebrow', 'brand_name', 'tagline', 'heading', 'paragraph', 'badge_alt', 'photo_alt'];

// Admin > Pages > Real Estate > Hero: brand lines, logo badge, heading, paragraph, two buttons and the photo.
export default function RealEstateHeroTab() {
  const { admin } = useAuth();
  const toast = useToast();
  const ro = !canDo(admin, 'real_estate', 'edit');
  const [form, setForm] = useState(null);
  const [files, setFiles] = useState({ badge_image: null, photo: null });
  const [saved, setSaved] = useState({ badge_image: null, photo: null });
  const [india, setIndia] = useState('');
  const [snapshot, setSnapshot] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);

  const snap = (f, fl) => JSON.stringify([f, fl.badge_image ? fl.badge_image.name + fl.badge_image.size : '', fl.photo ? fl.photo.name + fl.photo.size : '']);
  const apply = (h) => {
    const f = { badge_enabled: h.badge.enabled, consult: h.consult, wa: h.wa };
    TEXTS.forEach((k) => { f[k] = k === 'badge_alt' ? h.badge.alt : k === 'photo_alt' ? h.photo.alt : h[k]; });
    const fl = { badge_image: null, photo: null };
    setForm(f); setFiles(fl); setSaved({ badge_image: h.badge.path, photo: h.photo.path }); setSnapshot(snap(f, fl)); setErrors({});
  };
  const load = useCallback(() => {
    setLoading(true);
    setLoadError('');
    api.realEstateHero().then((d) => { apply(d.hero); setIndia(d.india_number); }).catch((e) => setLoadError(e.message)).finally(() => setLoading(false));
  }, []);
  useEffect(load, [load]);

  const dirty = form && snap(form, files) !== snapshot;
  const clearErr = (...keys) => setErrors((er) => { const n = { ...er }; keys.forEach((k) => delete n[k]); return n; });
  const setText = (k) => (e) => { setForm((f) => ({ ...f, [k]: e.target.value })); clearErr(k); };
  const setBtn = (key, p) => { setForm((f) => ({ ...f, [key]: { ...f[key], ...p } })); clearErr(`${key}_label`); };
  const pick = (field, label) => (f) => { const m = checkImage(f, label); if (m) setErrors((er) => ({ ...er, [field]: m })); else { clearErr(field); setFiles((fl) => ({ ...fl, [field]: f })); } };

  function validate() {
    const e = {};
    if (!form.heading.trim()) e.heading = 'Heading is required.';
    ['consult', 'wa'].forEach((k) => { if (form[k].enabled && !form[k].label.trim()) e[`${k}_label`] = 'Button text is required while the button is on.'; });
    return e;
  }

  async function onSubmit(ev) {
    ev.preventDefault();
    if (ro) return;
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) {
      setTimeout(() => document.getElementById(`re-${Object.keys(e)[0]}`)?.focus(), 0);
      toast.error('Please fix the highlighted fields.');
      return;
    }
    const fd = new FormData();
    fd.append('data', JSON.stringify(form));
    if (files.badge_image) fd.append('badge_image', files.badge_image);
    if (files.photo) fd.append('photo', files.photo);
    setSaving(true);
    try {
      const d = await api.saveRealEstateHero(fd);
      toast.success(d.message);
      apply(d.hero);
    } catch (err) {
      if (err.errors) setErrors(err.errors);
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  const text = (k, label, props = {}, hint) => (
    <Field id={`re-${k}`} label={label} optional={!props.required} required={props.required} error={errors[k]} hint={hint}>
      <input id={`re-${k}`} className="ac-input" maxLength={props.max || 120} disabled={ro} value={form[k]} onChange={setText(k)} />
    </Field>
  );

  return (
    <LoadState loading={loading} error={loadError} onRetry={load}>
      {form && (
        <form onSubmit={onSubmit} noValidate>
          <div className="ac-card ac-stack">
            <h3 className="ac-card-title">Brand lines</h3>
            <p className="ac-hint">The small block above the heading: logo badge on the left and three lines beside it.</p>
            {text('eyebrow', 'Gold line', { max: 100 }, 'Shown in small gold capitals, e.g. A Venture of JS Universal Groups.')}
            {text('brand_name', 'Name line', { max: 100 })}
            {text('tagline', 'Light line', { max: 120 })}
            <div className="hm-btn">
              <h4 className="ft-sub">Logo badge</h4>
              <label className="ac-switch"><input type="checkbox" checked={form.badge_enabled} disabled={ro} onChange={(e) => setForm((f) => ({ ...f, badge_enabled: e.target.checked }))} /><span>Show the logo badge</span></label>
              <ImagePicker label="Logo badge" file={files.badge_image} savedPath={saved.badge_image} removed={false} error={errors.badge_image} ro={ro} onPick={pick('badge_image', 'Logo badge')} />
              {text('badge_alt', 'Logo description', { max: 150 }, 'Read aloud by screen readers.')}
            </div>
          </div>

          <div className="ac-card ac-stack">
            <h3 className="ac-card-title">Hero text</h3>
            {text('heading', 'Heading', { required: true, max: 200 }, 'The main heading of the Real Estate page.')}
            <Field id="re-paragraph" label="Paragraph" optional error={errors.paragraph}>
              <textarea id="re-paragraph" className="ac-input ac-textarea" rows={5} maxLength={600} disabled={ro} value={form.paragraph} onChange={setText('paragraph')} />
            </Field>
          </div>

          <div className="ac-card ac-stack">
            <h3 className="ac-card-title">Buttons</h3>
            <div className="hm-btn">
              <h4 className="ft-sub">Consultation button (gold)</h4>
              <label className="ac-switch"><input type="checkbox" checked={form.consult.enabled} disabled={ro} onChange={(e) => setBtn('consult', { enabled: e.target.checked })} /><span>Show this button</span></label>
              <Field id="re-consult_label" label="Button text" required={form.consult.enabled} error={errors.consult_label} hint="Scrolls to the enquiry form on this page once that section is built. Until then it opens the Contact page.">
                <input id="re-consult_label" className="ac-input" maxLength={60} disabled={ro} value={form.consult.label} onChange={(e) => setBtn('consult', { label: e.target.value })} />
              </Field>
            </div>
            <div className="hm-btn">
              <h4 className="ft-sub">WhatsApp button (teal)</h4>
              <label className="ac-switch"><input type="checkbox" checked={form.wa.enabled} disabled={ro} onChange={(e) => setBtn('wa', { enabled: e.target.checked })} /><span>Show this button</span></label>
              <Field id="re-wa_label" label="Button text" required={form.wa.enabled} error={errors.wa_label}
                hint={india ? `Opens WhatsApp with the India desk number ${india} (from the Header page).` : 'The Header page has no India desk number, so the button stays hidden on the website until you add one.'}>
                <input id="re-wa_label" className="ac-input" maxLength={60} disabled={ro} value={form.wa.label} onChange={(e) => setBtn('wa', { label: e.target.value })} />
              </Field>
            </div>
          </div>

          <div className="ac-card ac-stack">
            <h3 className="ac-card-title">Photo</h3>
            <p className="ac-hint">The large photo on the right. JPG, PNG, WEBP or GIF, up to 2 MB. A wide photo (2:1) fits best.</p>
            <ImagePicker label="Hero photo" file={files.photo} savedPath={saved.photo} removed={false} error={errors.photo} ro={ro} onPick={pick('photo', 'Hero photo')} />
            {text('photo_alt', 'Photo description', { max: 150 }, 'Read aloud by screen readers and used by search engines.')}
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
