import { useCallback, useEffect, useState } from 'react';
import { api } from '../../../services/api.js';
import { LoadState, Field } from '../../components/ui/Field.jsx';
import { useAuth } from '../../AuthContext.jsx';
import { canDo } from '../../permissions.js';
import { useToast } from '../../ToastContext.jsx';
import ImagePicker from '../home/ImagePicker.jsx';

const TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const checkImage = (f) => (!TYPES.includes(f.type) ? 'Background photo must be a JPG, PNG, WEBP or GIF image.' : f.size > 2 * 1024 * 1024 ? 'Background photo must be 2 MB or smaller.' : '');

// Admin > Pages > Contact > Hero: gold pill, heading, paragraph, background photo and the optional dark overlay.
export default function ContactHeroTab() {
  const { admin } = useAuth();
  const toast = useToast();
  const ro = !canDo(admin, 'contact', 'edit');
  const [form, setForm] = useState(null);
  const [file, setFile] = useState(null);
  const [saved, setSaved] = useState(null);
  const [removed, setRemoved] = useState(false);
  const [snapshot, setSnapshot] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);

  const snap = (f, fl, rm) => JSON.stringify([f, fl ? fl.name + fl.size : '', rm]);
  const apply = (h) => {
    const f = { pill: h.pill, heading: h.heading, paragraph: h.paragraph, photo_alt: h.photo.alt, overlay_enabled: h.overlay_enabled, overlay_strength: String(h.overlay_strength) };
    setForm(f); setFile(null); setRemoved(false); setSaved(h.photo.path); setSnapshot(snap(f, null, false)); setErrors({});
  };
  const load = useCallback(() => {
    setLoading(true);
    setLoadError('');
    api.contactHero().then((d) => apply(d.hero)).catch((e) => setLoadError(e.message)).finally(() => setLoading(false));
  }, []);
  useEffect(load, [load]);

  const dirty = form && snap(form, file, removed) !== snapshot;
  const clearErr = (k) => setErrors((er) => { const n = { ...er }; delete n[k]; return n; });
  const setText = (k) => (e) => { setForm((f) => ({ ...f, [k]: e.target.value })); clearErr(k); };

  async function onSubmit(ev) {
    ev.preventDefault();
    if (ro) return;
    const e = {};
    if (!form.heading.trim()) e.heading = 'Heading is required.';
    if (!/^\d+$/.test(form.overlay_strength) || Number(form.overlay_strength) > 80) e.overlay_strength = 'Enter a number from 0 to 80.';
    if (Object.keys(e).length) {
      setErrors(e);
      setTimeout(() => document.getElementById(`ct-${Object.keys(e)[0]}`)?.focus(), 0);
      toast.error('Please fix the highlighted fields.');
      return;
    }
    const fd = new FormData();
    fd.append('data', JSON.stringify({ ...form, overlay_strength: Number(form.overlay_strength), remove_photo: removed && !file }));
    if (file) fd.append('photo', file);
    setSaving(true);
    try {
      const d = await api.saveContactHero(fd);
      toast.success(d.message);
      apply(d.hero);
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
            <h3 className="ac-card-title">Hero text</h3>
            <Field id="ct-pill" label="Gold pill text" optional error={errors.pill}>
              <input id="ct-pill" className="ac-input" maxLength={80} disabled={ro} value={form.pill} onChange={setText('pill')} />
            </Field>
            <Field id="ct-heading" label="Heading" required error={errors.heading} hint="The main heading of the Contact page.">
              <input id="ct-heading" className="ac-input" maxLength={200} disabled={ro} value={form.heading} onChange={setText('heading')} />
            </Field>
            <Field id="ct-paragraph" label="Paragraph" optional error={errors.paragraph}>
              <textarea id="ct-paragraph" className="ac-input ac-textarea" rows={4} maxLength={600} disabled={ro} value={form.paragraph} onChange={setText('paragraph')} />
            </Field>
          </div>

          <div className="ac-card ac-stack">
            <h3 className="ac-card-title">Background photo</h3>
            <p className="ac-hint">A wide photo behind the text, about 1920 × 600 or bigger. JPG, PNG, WEBP or GIF, up to 2 MB. Without a photo the banner is navy.</p>
            <ImagePicker label="Background photo" file={file} savedPath={saved} removed={removed} error={errors.photo} ro={ro} canRemove
              onPick={(f) => { const m = checkImage(f); if (m) setErrors((er) => ({ ...er, photo: m })); else { clearErr('photo'); setFile(f); setRemoved(false); } }}
              onRemove={() => { setFile(null); setRemoved(true); }}
              onUndoRemove={() => setRemoved(false)} />
            <Field id="ct-photo_alt" label="Photo description" optional error={errors.photo_alt} hint="Read aloud by screen readers and used by search engines.">
              <input id="ct-photo_alt" className="ac-input" maxLength={150} disabled={ro} value={form.photo_alt} onChange={setText('photo_alt')} />
            </Field>
            <label className="ac-switch hd-vis">
              <input type="checkbox" checked={form.overlay_enabled} disabled={ro} onChange={(e) => setForm((f) => ({ ...f, overlay_enabled: e.target.checked }))} />
              <span>Dark layer over the photo (makes the text easier to read)</span>
            </label>
            {form.overlay_enabled && (
              <Field id="ct-overlay_strength" label="Dark layer strength (0 to 80)" error={errors.overlay_strength} hint="Higher is darker. 40 to 55 works well.">
                <input id="ct-overlay_strength" className="ac-input" inputMode="numeric" maxLength={2} disabled={ro} value={form.overlay_strength} onChange={setText('overlay_strength')} />
              </Field>
            )}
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
