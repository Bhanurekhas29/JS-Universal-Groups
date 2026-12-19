import { useCallback, useEffect, useState } from 'react';
import { api } from '../../../services/api.js';
import { LoadState, Field } from '../../components/ui/Field.jsx';
import { useAuth } from '../../AuthContext.jsx';
import { canDo } from '../../permissions.js';
import { useToast } from '../../ToastContext.jsx';
import ImagePicker from '../home/ImagePicker.jsx';

const TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const checkImage = (f) => (!TYPES.includes(f.type) ? 'Hero photo must be a JPG, PNG, WEBP or GIF image.' : f.size > 2 * 1024 * 1024 ? 'Hero photo must be 2 MB or smaller.' : '');

// Admin > Pages > About > Hero: gold pill, heading, paragraph and the photo.
export default function AboutHeroTab() {
  const { admin } = useAuth();
  const toast = useToast();
  const ro = !canDo(admin, 'about', 'edit');
  const [form, setForm] = useState(null);
  const [file, setFile] = useState(null);
  const [saved, setSaved] = useState(null);
  const [snapshot, setSnapshot] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);

  const snap = (f, fl) => JSON.stringify([f, fl ? fl.name + fl.size : '']);
  const apply = (h) => {
    const f = { pill: h.pill, heading: h.heading, paragraph: h.paragraph, photo_alt: h.photo.alt };
    setForm(f); setFile(null); setSaved(h.photo.path); setSnapshot(snap(f, null)); setErrors({});
  };
  const load = useCallback(() => {
    setLoading(true);
    setLoadError('');
    api.aboutHero().then((d) => apply(d.hero)).catch((e) => setLoadError(e.message)).finally(() => setLoading(false));
  }, []);
  useEffect(load, [load]);

  const dirty = form && snap(form, file) !== snapshot;
  const clearErr = (k) => setErrors((er) => { const n = { ...er }; delete n[k]; return n; });
  const setText = (k) => (e) => { setForm((f) => ({ ...f, [k]: e.target.value })); clearErr(k); };

  async function onSubmit(ev) {
    ev.preventDefault();
    if (ro) return;
    if (!form.heading.trim()) {
      setErrors({ heading: 'Heading is required.' });
      setTimeout(() => document.getElementById('ab-heading')?.focus(), 0);
      toast.error('Please fix the highlighted fields.');
      return;
    }
    const fd = new FormData();
    fd.append('data', JSON.stringify(form));
    if (file) fd.append('photo', file);
    setSaving(true);
    try {
      const d = await api.saveAboutHero(fd);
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
            <Field id="ab-pill" label="Gold pill text" optional error={errors.pill}>
              <input id="ab-pill" className="ac-input" maxLength={80} disabled={ro} value={form.pill} onChange={setText('pill')} />
            </Field>
            <Field id="ab-heading" label="Heading" required error={errors.heading} hint="The main heading of the About page.">
              <input id="ab-heading" className="ac-input" maxLength={200} disabled={ro} value={form.heading} onChange={setText('heading')} />
            </Field>
            <Field id="ab-paragraph" label="Paragraph" optional error={errors.paragraph}>
              <textarea id="ab-paragraph" className="ac-input ac-textarea" rows={5} maxLength={600} disabled={ro} value={form.paragraph} onChange={setText('paragraph')} />
            </Field>
          </div>

          <div className="ac-card ac-stack">
            <h3 className="ac-card-title">Photo</h3>
            <p className="ac-hint">The photo on the right. JPG, PNG, WEBP or GIF, up to 2 MB. A wide photo fits best.</p>
            <ImagePicker label="Hero photo" file={file} savedPath={saved} removed={false} error={errors.photo} ro={ro}
              onPick={(f) => { const m = checkImage(f); if (m) setErrors((er) => ({ ...er, photo: m })); else { clearErr('photo'); setFile(f); } }} />
            <Field id="ab-photo_alt" label="Photo description" optional error={errors.photo_alt} hint="Read aloud by screen readers and used by search engines.">
              <input id="ab-photo_alt" className="ac-input" maxLength={150} disabled={ro} value={form.photo_alt} onChange={setText('photo_alt')} />
            </Field>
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
