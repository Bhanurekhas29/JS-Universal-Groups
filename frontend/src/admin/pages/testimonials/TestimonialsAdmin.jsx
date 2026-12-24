import { useCallback, useEffect, useState } from 'react';
import { ArrowUp, ArrowDown, Trash2, Plus, Pencil, Star } from 'lucide-react';
import { api } from '../../../services/api.js';
import { PageHeader, LoadState, Field } from '../../components/ui/Field.jsx';
import Sheet from '../../components/ui/Sheet.jsx';
import ConfirmDialog from '../../components/ui/ConfirmDialog.jsx';
import ImagePicker from '../home/ImagePicker.jsx';
import { useAuth } from '../../AuthContext.jsx';
import { canDo } from '../../permissions.js';
import { useToast } from '../../ToastContext.jsx';
import { usePaging } from '../../components/ui/Pagination.jsx';
import { mediaUrl } from '../../../config/brand.js';
import './testimonials-admin.css';

// Admin > Pages > Testimonials: the reviews shown on the Home page, above the FAQs.
const EMPTY = { id: 0, name: '', rating: 5, body: '', show_as: 'initials', photo: '', visible: true };
const SHOW_AS = [['photo', 'Profile picture'], ['initials', 'Initials only'], ['none', 'No profile']];
const IMG_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const initials = (name) => name.trim().split(/\s+/).slice(0, 2).map((w) => w[0] || '').join('').toUpperCase();

function Editor({ item, onClose, onSaved }) {
  const toast = useToast();
  const [form, setForm] = useState(item);
  const [file, setFile] = useState(null);
  const [removed, setRemoved] = useState(false);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const set = (k, v) => { setForm((f) => ({ ...f, [k]: v })); setErrors((e) => ({ ...e, [k]: undefined })); };
  const pick = (f) => {
    const problem = !IMG_TYPES.includes(f.type) ? 'Photo must be a JPG, PNG, WEBP or GIF image.' : f.size > 2 * 1024 * 1024 ? 'Photo must be 2 MB or smaller.' : '';
    setErrors((e) => ({ ...e, photo: problem || undefined }));
    if (!problem) { setFile(f); setRemoved(false); }
  };

  async function submit(ev) {
    ev.preventDefault();
    const e = {};
    if (!form.name.trim()) e.name = 'Name is required.';
    if (!form.body.trim()) e.body = 'Review text is required.';
    if (Object.keys(e).length) {
      setErrors(e);
      setTimeout(() => document.getElementById(`tm-${Object.keys(e)[0]}`)?.focus(), 0);
      return;
    }
    const fd = new FormData();
    fd.append('data', JSON.stringify({ ...form, remove_photo: removed && !file }));
    if (file && form.show_as === 'photo') fd.append('photo', file);
    setSaving(true);
    try {
      const d = await api.saveTestimonial(fd);
      toast.success(d.message);
      onSaved(d.items, !form.id);
    } catch (err) {
      if (err.errors) setErrors(err.errors);
      toast.error(err.message);
      setSaving(false);
    }
  }

  return (
    <Sheet title={form.id ? 'Edit testimonial' : 'Add testimonial'} titleId="tm-sheet-title" onClose={onClose} busy={saving}
      footer={(
        <>
          <button type="button" className="tb-btn tb-btn--ghost ac-btn-auto" onClick={onClose} disabled={saving}>Cancel</button>
          <button type="submit" form="tm-form" className="tb-btn ac-btn-auto" disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>
        </>
      )}>
      <form id="tm-form" className="ac-stack" onSubmit={submit} noValidate>
        <Field id="tm-name" label="Reviewer name" required error={errors.name}>
          <input id="tm-name" className="ac-input" maxLength={80} value={form.name} onChange={(e) => set('name', e.target.value)} />
        </Field>
        <Field id="tm-rating" label="Stars" error={errors.rating}>
          <select id="tm-rating" className="ac-input ac-select" value={form.rating} onChange={(e) => set('rating', Number(e.target.value))}>
            {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} {n === 1 ? 'star' : 'stars'}</option>)}
          </select>
        </Field>
        <Field id="tm-body" label="Review text" required error={errors.body} hint="Copy it word for word from Google.">
          <textarea id="tm-body" className="ac-input ac-textarea" rows={6} maxLength={1500} value={form.body} onChange={(e) => set('body', e.target.value)} />
        </Field>
        <Field id="tm-show_as" label="Show profile as" error={errors.show_as} hint="Profile picture shows initials until a photo is uploaded.">
          <select id="tm-show_as" className="ac-input ac-select" value={form.show_as} onChange={(e) => set('show_as', e.target.value)}>
            {SHOW_AS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </Field>
        {form.show_as === 'photo' && (
          <div className="tm-photo">
            <ImagePicker label="Profile picture" file={file} savedPath={form.photo || null} removed={removed} error={errors.photo} ro={saving} canRemove
              onPick={pick} onRemove={() => { setFile(null); setRemoved(true); }} onUndoRemove={() => setRemoved(false)} />
          </div>
        )}
        <label className="ac-switch"><input type="checkbox" checked={form.visible} onChange={(e) => set('visible', e.target.checked)} /><span>Visible on the website</span></label>
      </form>
    </Sheet>
  );
}

export default function TestimonialsAdmin() {
  const { admin } = useAuth();
  const toast = useToast();
  const canEdit = canDo(admin, 'testimonials', 'edit');
  const canAdd = canDo(admin, 'testimonials', 'add');
  const canDelete = canDo(admin, 'testimonials', 'delete');
  const [settings, setSettings] = useState(null);
  const [saved, setSaved] = useState('');
  const [items, setItems] = useState([]);
  const [limit, setLimit] = useState(100);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(null);
  const [removing, setRemoving] = useState(null);
  const paging = usePaging();

  const applySettings = (s) => { setSettings(s); setSaved(JSON.stringify(s)); setErrors({}); };
  const load = useCallback(() => {
    setLoading(true); setLoadError('');
    api.testimonials().then((d) => { applySettings(d.settings); setItems(d.items); setLimit(d.limit); }).catch((e) => setLoadError(e.message)).finally(() => setLoading(false));
  }, []);
  useEffect(load, [load]);

  const set = (k, v) => { setSettings((s) => ({ ...s, [k]: v })); setErrors((e) => ({ ...e, [k]: undefined })); };
  const run = async (fn) => {
    setBusy(true);
    try { return await fn(); } catch (err) { if (err.errors) setErrors(err.errors); toast.error(err.message); return null; } finally { setBusy(false); }
  };
  const saveSettings = async (ev) => {
    ev.preventDefault();
    const d = await run(() => api.saveTestimonialSettings(settings));
    if (d) { applySettings(d.settings); toast.success(d.message); }
  };
  const move = async (id, dir) => { const d = await run(() => api.moveTestimonial(id, dir)); if (d) setItems(d.items); };
  const confirmDelete = async () => {
    const d = await run(() => api.deleteTestimonial(removing.id));
    if (d) { setItems(d.items); toast.success(d.message); }
    setRemoving(null);
  };
  const text = (k, label, max, hint) => (
    <Field id={`tms-${k}`} label={label} error={errors[k]} hint={hint}>
      <input id={`tms-${k}`} className="ac-input" maxLength={max} disabled={!canEdit} value={settings[k]} onChange={(e) => set(k, e.target.value)} />
    </Field>
  );

  const [from, to] = paging.slice('list', items.length);
  return (
    <section className="ac-page">
      <PageHeader title="Testimonials" description="Reviews shown on the Home page, above the FAQs. The section stays hidden until there is a visible review." />
      <LoadState loading={loading} error={loadError} onRetry={load}>
        {settings && (
          <>
            <form className="ac-card ac-stack" onSubmit={saveSettings} noValidate>
              <h3 className="ac-card-title">Section heading and Google rating</h3>
              <label className="ac-switch"><input type="checkbox" checked={settings.visible} disabled={!canEdit} onChange={(e) => set('visible', e.target.checked)} /><span>Show this section on the website</span></label>
              <div className="ac-grid">
                {text('eyebrow', 'Small line above the heading', 40)}
                {text('heading', 'Heading', 150)}
                {text('rating', 'Google rating', 3, 'For example 4.9. Leave empty to hide the rating.')}
                {text('review_count', 'Number of reviews', 7)}
                {text('count_label', 'Words after the number', 40)}
              </div>
              {canEdit && <div><button type="submit" className="tb-btn ac-btn-auto" disabled={busy || JSON.stringify(settings) === saved}>Save section</button></div>}
            </form>

            <div className="ac-card ac-stack">
              <h3 className="ac-card-title">Reviews ({items.length})</h3>
              <ul className="tm-list">
                {items.slice(from, to).map((t, k) => {
                  const i = from + k;
                  return (
                    <li key={t.id} className={t.visible ? '' : 'is-off'}>
                      <span className="tm-av" aria-hidden="true">{t.show_as === 'photo' && t.photo ? <img src={mediaUrl(t.photo)} alt="" /> : t.show_as === 'none' ? '—' : initials(t.name)}</span>
                      <div className="tm-main">
                        <p className="tm-name">{t.name}{!t.visible && <span className="ac-hint"> (hidden)</span>}</p>
                        <p className="tm-stars" aria-label={`${t.rating} of 5 stars`}>{Array.from({ length: t.rating }, (_, n) => <Star key={n} size={14} fill="currentColor" aria-hidden="true" />)}</p>
                        <p className="tm-body">{t.body}</p>
                      </div>
                      <div className="tm-tools">
                        <button type="button" className="ac-iconbtn" aria-label={`Move ${t.name} up`} disabled={!canEdit || busy || i === 0} onClick={() => move(t.id, -1)}><ArrowUp size={18} /></button>
                        <button type="button" className="ac-iconbtn" aria-label={`Move ${t.name} down`} disabled={!canEdit || busy || i === items.length - 1} onClick={() => move(t.id, 1)}><ArrowDown size={18} /></button>
                        <button type="button" className="ac-iconbtn" aria-label={`Edit ${t.name}`} disabled={!canEdit} onClick={() => setEditing(t)}><Pencil size={18} /></button>
                        <button type="button" className="ac-iconbtn ac-iconbtn--danger" aria-label={`Delete ${t.name}`} disabled={!canDelete} onClick={() => setRemoving(t)}><Trash2 size={18} /></button>
                      </div>
                    </li>
                  );
                })}
                {items.length === 0 && <li className="ac-hint">No reviews yet. Add the first one.</li>}
              </ul>
              {paging.bar('list', items.length)}
              {items.length < limit
                ? <button type="button" className="ft-add" disabled={!canAdd} onClick={() => setEditing(EMPTY)}><Plus size={18} aria-hidden="true" />Add testimonial</button>
                : <p className="ac-hint">You can add up to {limit} testimonials.</p>}
            </div>
          </>
        )}
      </LoadState>
      {editing && <Editor item={editing} onClose={() => setEditing(null)} onSaved={(list, added) => { setItems(list); if (added) paging.gotoLast('list', list.length); setEditing(null); }} />}
      {removing && <ConfirmDialog title="Delete testimonial" message={`Delete the review by ${removing.name}? This cannot be undone.`} confirmLabel="Delete" danger busy={busy} onConfirm={confirmDelete} onCancel={() => setRemoving(null)} />}
    </section>
  );
}
