import { useCallback, useEffect, useState } from 'react';
import { ArrowUp, ArrowDown, Trash2, Plus } from 'lucide-react';
import { api } from '../../../services/api.js';
import { LoadState, Field } from '../../components/ui/Field.jsx';
import { useAuth } from '../../AuthContext.jsx';
import { canDo } from '../../permissions.js';
import { useToast } from '../../ToastContext.jsx';
import ImagePicker from '../home/ImagePicker.jsx';
import { IconPicker } from '../home/JobCategoriesTab.jsx';

// Admin > Pages > About: Company Overview, What We Stand For, Charitable Trust band and Connect banner tabs.
// Each tab loads and saves its own section through /about/sections-*.php.
function useSection(sectionKey) {
  const { admin } = useAuth();
  const toast = useToast();
  const ro = !canDo(admin, 'about', 'edit');
  const [data, setData] = useState(null);
  const [extra, setExtra] = useState({ icons: [], pages: [] });
  const [snapshot, setSnapshot] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);

  const apply = (s) => { setData(s); setSnapshot(JSON.stringify(s)); setErrors({}); };
  const load = useCallback(() => {
    setLoading(true); setLoadError('');
    api.aboutSections().then((d) => { apply(d.sections[sectionKey]); setExtra({ icons: d.icons, pages: d.pages }); }).catch((e) => setLoadError(e.message)).finally(() => setLoading(false));
  }, [sectionKey]);
  useEffect(load, [load]);

  const set = (k, v) => { setData((d) => ({ ...d, [k]: v })); setErrors((e) => ({ ...e, [k]: undefined })); };
  const setList = (k, fn) => { setData((d) => ({ ...d, [k]: fn(d[k]) })); setErrors({}); };
  const save = async (payload, file, validate) => {
    if (ro) return;
    const e = validate ? validate() : {};
    if (Object.keys(e).length) {
      setErrors(e);
      setTimeout(() => document.getElementById(`as-${sectionKey}-${Object.keys(e)[0]}`)?.focus(), 0);
      toast.error('Please fix the highlighted fields.');
      return;
    }
    const fd = new FormData();
    fd.append('data', JSON.stringify({ key: sectionKey, ...payload }));
    if (file) fd.append('image', file);
    setSaving(true);
    try {
      const d = await api.saveAboutSection(fd);
      apply(d.section); toast.success('Saved');
    } catch (err) {
      if (err.errors) setErrors(err.errors);
      toast.error(err.message);
    } finally { setSaving(false); }
  };
  return { ro, data, extra, errors, setErrors, loading, loadError, load, saving, set, setList, save, dirty: data && JSON.stringify(data) !== snapshot, apply };
}

const SaveBar = ({ ro, saving, dirty }) => (ro
  ? <p className="ac-hint">You have view-only access to this page.</p>
  : <div className="ac-savebar"><button type="submit" className="tb-btn ac-btn-auto" disabled={saving || !dirty}>{saving ? 'Saving…' : 'Save changes'}</button></div>);

const VisibleSwitch = ({ checked, disabled, onChange }) => (
  <label className="ac-switch"><input type="checkbox" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} /><span>Show this section on the website</span></label>
);

// Move / remove buttons for one list row.
function RowTools({ i, n, ro, onMove, onRemove }) {
  return (
    <div className="hd-move">
      <button type="button" className="ac-iconbtn" aria-label="Move up" disabled={ro || i === 0} onClick={() => onMove(i, -1)}><ArrowUp size={18} /></button>
      <button type="button" className="ac-iconbtn" aria-label="Move down" disabled={ro || i === n - 1} onClick={() => onMove(i, 1)}><ArrowDown size={18} /></button>
      <button type="button" className="ac-iconbtn ac-iconbtn--danger" aria-label="Remove" disabled={ro} onClick={() => onRemove(i)}><Trash2 size={18} /></button>
    </div>
  );
}
const swap = (l, i, d) => { const n = [...l]; const j = i + d; if (j < 0 || j >= n.length) return l; [n[i], n[j]] = [n[j], n[i]]; return n; };

export function OverviewTab() {
  const s = useSection('overview');
  const { ro, data, errors } = s;
  const upd = (k, i, p) => s.setList(k, (l) => l.map((x, n) => (n === i ? (typeof x === 'string' ? p : { ...x, ...p }) : x)));
  const validate = () => {
    const e = {};
    if (!data.heading.trim()) e.heading = 'Heading is required.';
    data.paragraphs.forEach((p, i) => { if (!p.trim()) e[`paragraph_${i}`] = 'Paragraph is required.'; });
    data.rows.forEach((r, i) => { if (!r.label.trim()) e[`row_${i}_label`] = 'Required.'; if (!r.value.trim()) e[`row_${i}_value`] = 'Required.'; });
    return e;
  };
  return (
    <LoadState loading={s.loading} error={s.loadError} onRetry={s.load}>
      {data && (
        <form onSubmit={(ev) => { ev.preventDefault(); s.save(data, null, validate); }} noValidate>
          <div className="ac-card ac-stack">
            <h3 className="ac-card-title">Company Overview text</h3>
            <VisibleSwitch checked={data.visible} disabled={ro} onChange={(v) => s.set('visible', v)} />
            <Field id="as-overview-heading" label="Heading" required error={errors.heading}>
              <input id="as-overview-heading" className="ac-input" maxLength={200} disabled={ro} value={data.heading} onChange={(e) => s.set('heading', e.target.value)} />
            </Field>
            <h4 className="ft-sub">Paragraphs</h4>
            <ul className="hd-links">
              {data.paragraphs.map((p, i) => (
                <li key={i} className={errors[`paragraph_${i}`] ? 'has-error' : ''}>
                  <div className="hd-link-main">
                    <textarea id={`as-overview-paragraph_${i}`} className="ac-input ac-textarea" rows={4} aria-label={`Paragraph ${i + 1}`} maxLength={1000} disabled={ro} value={p} onChange={(e) => upd('paragraphs', i, e.target.value)} />
                    {errors[`paragraph_${i}`] && <p className="ac-error" role="alert">{errors[`paragraph_${i}`]}</p>}
                  </div>
                  <RowTools i={i} n={data.paragraphs.length} ro={ro} onMove={(x, d) => s.setList('paragraphs', (l) => swap(l, x, d))} onRemove={(x) => s.setList('paragraphs', (l) => l.filter((_, n) => n !== x))} />
                </li>
              ))}
            </ul>
            {data.paragraphs.length < 6 && <button type="button" className="ft-add" disabled={ro} onClick={() => s.setList('paragraphs', (l) => [...l, ''])}><Plus size={18} aria-hidden="true" />Add paragraph</button>}
          </div>
          <div className="ac-card ac-stack">
            <h3 className="ac-card-title">Company profile box</h3>
            <Field id="as-overview-profile_title" label="Box title" optional>
              <input id="as-overview-profile_title" className="ac-input" maxLength={80} disabled={ro} value={data.profile_title} onChange={(e) => s.set('profile_title', e.target.value)} />
            </Field>
            <ul className="hd-links">
              {data.rows.map((r, i) => (
                <li key={i} className={errors[`row_${i}_label`] || errors[`row_${i}_value`] ? 'has-error' : ''}>
                  <div className="hd-link-main fq-fields">
                    <input id={`as-overview-row_${i}_label`} className="ac-input" aria-label="Label" placeholder="Label, e.g. Offices" maxLength={80} disabled={ro} value={r.label} onChange={(e) => upd('rows', i, { label: e.target.value })} />
                    <textarea id={`as-overview-row_${i}_value`} className="ac-input ac-textarea" rows={2} aria-label="Value" placeholder="Value" maxLength={200} disabled={ro} value={r.value} onChange={(e) => upd('rows', i, { value: e.target.value })} />
                    {(errors[`row_${i}_label`] || errors[`row_${i}_value`]) && <p className="ac-error" role="alert">Label and value are required.</p>}
                  </div>
                  <label className="ac-switch hd-vis"><input type="checkbox" checked={r.visible} disabled={ro} onChange={(e) => upd('rows', i, { visible: e.target.checked })} /><span>Visible</span></label>
                  <RowTools i={i} n={data.rows.length} ro={ro} onMove={(x, d) => s.setList('rows', (l) => swap(l, x, d))} onRemove={(x) => s.setList('rows', (l) => l.filter((_, n) => n !== x))} />
                </li>
              ))}
              {data.rows.length === 0 && <li className="ac-hint">No rows. The profile box is hidden on the website.</li>}
            </ul>
            {data.rows.length < 12 && <button type="button" className="ft-add" disabled={ro} onClick={() => s.setList('rows', (l) => [...l, { label: '', value: '', visible: true }])}><Plus size={18} aria-hidden="true" />Add row</button>}
          </div>
          <SaveBar ro={ro} saving={s.saving} dirty={s.dirty} />
        </form>
      )}
    </LoadState>
  );
}

export function StandTab() {
  const s = useSection('stand');
  const { ro, data, errors, extra } = s;
  const upd = (i, p) => s.setList('tiles', (l) => l.map((x, n) => (n === i ? { ...x, ...p } : x)));
  const validate = () => {
    const e = {};
    if (!data.heading.trim()) e.heading = 'Heading is required.';
    data.tiles.forEach((t, i) => { if (!t.title.trim()) e[`tile_${i}_title`] = 'Title is required.'; });
    return e;
  };
  return (
    <LoadState loading={s.loading} error={s.loadError} onRetry={s.load}>
      {data && (
        <form onSubmit={(ev) => { ev.preventDefault(); s.save(data, null, validate); }} noValidate>
          <div className="ac-card ac-stack">
            <h3 className="ac-card-title">What We Stand For</h3>
            <VisibleSwitch checked={data.visible} disabled={ro} onChange={(v) => s.set('visible', v)} />
            <Field id="as-stand-heading" label="Heading" required error={errors.heading}>
              <input id="as-stand-heading" className="ac-input" maxLength={200} disabled={ro} value={data.heading} onChange={(e) => s.set('heading', e.target.value)} />
            </Field>
            <h4 className="ft-sub">Tiles</h4>
            <ul className="hd-links">
              {data.tiles.map((t, i) => (
                <li key={i} className={`jo-card${errors[`tile_${i}_title`] ? ' has-error' : ''}`}>
                  <div className="jo-card-top">
                    <IconPicker id={`as-stand-tile_${i}_icon`} value={t.icon} disabled={ro} error={errors[`tile_${i}_icon`]} onChange={(v) => upd(i, { icon: v })} />
                    <div className="hd-link-main">
                      <input id={`as-stand-tile_${i}_title`} className="ac-input" aria-label="Title" placeholder="Title, e.g. Trust" maxLength={100} disabled={ro} value={t.title} onChange={(e) => upd(i, { title: e.target.value })} />
                      {errors[`tile_${i}_title`] && <p className="ac-error" role="alert">{errors[`tile_${i}_title`]}</p>}
                    </div>
                  </div>
                  <textarea className="ac-input ac-textarea" rows={3} aria-label="Description" placeholder="Short description" maxLength={300} disabled={ro} value={t.description} onChange={(e) => upd(i, { description: e.target.value })} />
                  <label className="ac-switch hd-vis"><input type="checkbox" checked={t.visible} disabled={ro} onChange={(e) => upd(i, { visible: e.target.checked })} /><span>Visible</span></label>
                  <RowTools i={i} n={data.tiles.length} ro={ro} onMove={(x, d) => s.setList('tiles', (l) => swap(l, x, d))} onRemove={(x) => s.setList('tiles', (l) => l.filter((_, n) => n !== x))} />
                </li>
              ))}
              {data.tiles.length === 0 && <li className="ac-hint">No tiles. The section is hidden on the website.</li>}
            </ul>
            {data.tiles.length < 9 && <button type="button" className="ft-add" disabled={ro} onClick={() => s.setList('tiles', (l) => [...l, { icon: extra.icons.includes('briefcase') ? 'briefcase' : extra.icons[0], title: '', description: '', visible: true }])}><Plus size={18} aria-hidden="true" />Add tile</button>}
          </div>
          <SaveBar ro={ro} saving={s.saving} dirty={s.dirty} />
        </form>
      )}
    </LoadState>
  );
}

const IMG_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
export function TrustTab() {
  const s = useSection('trust');
  const { ro, data, errors, extra } = s;
  const [file, setFile] = useState(null);
  const [removed, setRemoved] = useState(false);
  const upd = (i, p) => s.setList('activities', (l) => l.map((x, n) => (n === i ? { ...x, ...p } : x)));
  const validate = () => {
    const e = {};
    if (!data.heading.trim()) e.heading = 'Heading is required.';
    data.activities.forEach((a, i) => { if (!a.title.trim()) e[`act_${i}_title`] = 'Title is required.'; });
    return e;
  };
  const dirty = s.dirty || !!file || removed;
  return (
    <LoadState loading={s.loading} error={s.loadError} onRetry={s.load}>
      {data && (
        <form onSubmit={async (ev) => { ev.preventDefault(); await s.save({ ...data, remove_image: removed && !file }, file, validate); setFile(null); setRemoved(false); }} noValidate>
          <div className="ac-card ac-stack">
            <h3 className="ac-card-title">Charitable Trust band</h3>
            <VisibleSwitch checked={data.visible} disabled={ro} onChange={(v) => s.set('visible', v)} />
            <Field id="as-trust-heading" label="Heading" required error={errors.heading}>
              <input id="as-trust-heading" className="ac-input" maxLength={200} disabled={ro} value={data.heading} onChange={(e) => s.set('heading', e.target.value)} />
            </Field>
            <Field id="as-trust-paragraph" label="Paragraph" optional error={errors.paragraph}>
              <textarea id="as-trust-paragraph" className="ac-input ac-textarea" rows={4} maxLength={1000} disabled={ro} value={data.paragraph} onChange={(e) => s.set('paragraph', e.target.value)} />
            </Field>
            <div className="hm-btn">
              <h4 className="ft-sub">Photo</h4>
              <p className="ac-hint">A real photo of the trust&apos;s work, shown behind the band. JPG, PNG, WEBP or GIF, up to 2 MB.</p>
              <ImagePicker label="Trust photo" file={file} savedPath={data.image || null} removed={removed} error={errors.image} ro={ro} canRemove
                onPick={(f) => { if (!IMG_TYPES.includes(f.type)) s.setErrors((e) => ({ ...e, image: 'Photo must be a JPG, PNG, WEBP or GIF image.' })); else if (f.size > 2 * 1024 * 1024) s.setErrors((e) => ({ ...e, image: 'Photo must be 2 MB or smaller.' })); else { s.setErrors((e) => ({ ...e, image: undefined })); setFile(f); setRemoved(false); } }}
                onRemove={() => { setFile(null); setRemoved(true); }} onUndoRemove={() => setRemoved(false)} />
              <Field id="as-trust-image_alt" label="Photo description (for screen readers and search)" optional error={errors.image_alt}>
                <input id="as-trust-image_alt" className="ac-input" maxLength={150} disabled={ro} value={data.image_alt} onChange={(e) => s.set('image_alt', e.target.value)} />
              </Field>
            </div>
          </div>
          <div className="ac-card ac-stack">
            <h3 className="ac-card-title">Charitable activities</h3>
            <p className="ac-hint">Add real activities with the place, date and what was done. With none added, this block stays hidden on the website.</p>
            <Field id="as-trust-activities_heading" label="Block heading" optional>
              <input id="as-trust-activities_heading" className="ac-input" maxLength={100} disabled={ro} value={data.activities_heading} onChange={(e) => s.set('activities_heading', e.target.value)} />
            </Field>
            <ul className="hd-links">
              {data.activities.map((a, i) => (
                <li key={i} className={errors[`act_${i}_title`] ? 'has-error' : ''}>
                  <div className="hd-link-main fq-fields">
                    <input id={`as-trust-act_${i}_title`} className="ac-input" aria-label="Activity title" placeholder="Activity title" maxLength={150} disabled={ro} value={a.title} onChange={(e) => upd(i, { title: e.target.value })} />
                    {errors[`act_${i}_title`] && <p className="ac-error" role="alert">{errors[`act_${i}_title`]}</p>}
                    <div className="ft-fields">
                      <input className="ac-input" aria-label="Place" placeholder="Place" maxLength={100} disabled={ro} value={a.place} onChange={(e) => upd(i, { place: e.target.value })} />
                      <input className="ac-input" aria-label="Date" placeholder="Date, e.g. March 2026" maxLength={60} disabled={ro} value={a.date} onChange={(e) => upd(i, { date: e.target.value })} />
                    </div>
                    <textarea className="ac-input ac-textarea" rows={3} aria-label="What was done" placeholder="What was done and who was helped" maxLength={300} disabled={ro} value={a.description} onChange={(e) => upd(i, { description: e.target.value })} />
                  </div>
                  <label className="ac-switch hd-vis"><input type="checkbox" checked={a.visible} disabled={ro} onChange={(e) => upd(i, { visible: e.target.checked })} /><span>Visible</span></label>
                  <RowTools i={i} n={data.activities.length} ro={ro} onMove={(x, d) => s.setList('activities', (l) => swap(l, x, d))} onRemove={(x) => s.setList('activities', (l) => l.filter((_, n) => n !== x))} />
                </li>
              ))}
              {data.activities.length === 0 && <li className="ac-hint">No activities yet.</li>}
            </ul>
            {data.activities.length < 12 && <button type="button" className="ft-add" disabled={ro} onClick={() => s.setList('activities', (l) => [...l, { title: '', place: '', date: '', description: '', visible: true }])}><Plus size={18} aria-hidden="true" />Add activity</button>}
          </div>
          <div className="ac-card ac-stack">
            <h3 className="ac-card-title">Button</h3>
            <p className="ac-hint">Leave the button text empty to hide the button.</p>
            <div className="ac-grid">
              <Field id="as-trust-btn_label" label="Button text" optional error={errors.btn_label}>
                <input id="as-trust-btn_label" className="ac-input" maxLength={60} disabled={ro} value={data.btn_label} onChange={(e) => s.set('btn_label', e.target.value)} />
              </Field>
              <Field id="as-trust-btn_page" label="Opens page" error={errors.btn_page}>
                <select id="as-trust-btn_page" className="ac-input ac-select" disabled={ro} value={data.btn_page} onChange={(e) => s.set('btn_page', e.target.value)}>
                  {extra.pages.map((p) => <option key={p.key} value={p.key}>{p.label}</option>)}
                </select>
              </Field>
              <Field id="as-trust-btn_url" label="Custom link" optional error={errors.btn_url} hint="Optional. Overrides the page above. Example: /contact?division=Charitable Trust Enquiry">
                <input id="as-trust-btn_url" className="ac-input" maxLength={200} disabled={ro} value={data.btn_url || ''} onChange={(e) => s.set('btn_url', e.target.value)} />
              </Field>
            </div>
          </div>
          {ro ? <p className="ac-hint">You have view-only access to this page.</p> : <div className="ac-savebar"><button type="submit" className="tb-btn ac-btn-auto" disabled={s.saving || !dirty}>{s.saving ? 'Saving…' : 'Save changes'}</button></div>}
        </form>
      )}
    </LoadState>
  );
}

export function ConnectTab() {
  const s = useSection('connect');
  const { ro, data, errors } = s;
  const validate = () => (data.heading.trim() ? {} : { heading: 'Heading is required.' });
  const btn = (k, title) => (
    <div className="ac-grid" key={k}>
      <label className="ac-switch"><input type="checkbox" checked={data[`${k}_enabled`]} disabled={ro} onChange={(e) => s.set(`${k}_enabled`, e.target.checked)} /><span>Show the {title} button</span></label>
      <Field id={`as-connect-${k}_label`} label={`${title} button text`} error={errors[`${k}_label`]}>
        <input id={`as-connect-${k}_label`} className="ac-input" maxLength={60} disabled={ro} value={data[`${k}_label`]} onChange={(e) => s.set(`${k}_label`, e.target.value)} />
      </Field>
    </div>
  );
  return (
    <LoadState loading={s.loading} error={s.loadError} onRetry={s.load}>
      {data && (
        <form onSubmit={(ev) => { ev.preventDefault(); s.save(data, null, validate); }} noValidate>
          <div className="ac-card ac-stack">
            <h3 className="ac-card-title">Connect banner</h3>
            <VisibleSwitch checked={data.visible} disabled={ro} onChange={(v) => s.set('visible', v)} />
            <Field id="as-connect-heading" label="Heading" required error={errors.heading}>
              <input id="as-connect-heading" className="ac-input" maxLength={200} disabled={ro} value={data.heading} onChange={(e) => s.set('heading', e.target.value)} />
            </Field>
            <Field id="as-connect-paragraph" label="Text" optional error={errors.paragraph}>
              <textarea id="as-connect-paragraph" className="ac-input ac-textarea" rows={3} maxLength={400} disabled={ro} value={data.paragraph} onChange={(e) => s.set('paragraph', e.target.value)} />
            </Field>
          </div>
          <div className="ac-card ac-stack">
            <h3 className="ac-card-title">Buttons</h3>
            <p className="ac-hint">The WhatsApp numbers and message come from the Header page. A WhatsApp button is left out when its number is empty. The Contact button opens the Contact page form.</p>
            {btn('dubai', 'WhatsApp Dubai')}
            {btn('india', 'WhatsApp India')}
            {btn('contact', 'Contact')}
          </div>
          <SaveBar ro={ro} saving={s.saving} dirty={s.dirty} />
        </form>
      )}
    </LoadState>
  );
}

// Heading above the two desk cards (used by the Desks tab).
export function DesksHeadingCard() {
  const s = useSection('desks');
  const { ro, data } = s;
  return (
    <LoadState loading={s.loading} error={s.loadError} onRetry={s.load}>
      {data && (
        <form className="ac-card ac-stack" onSubmit={(ev) => { ev.preventDefault(); s.save(data); }} noValidate>
          <h3 className="ac-card-title">Section heading</h3>
          <Field id="as-desks-heading" label="Heading above the desk cards" optional error={s.errors.heading}>
            <input id="as-desks-heading" className="ac-input" maxLength={200} disabled={ro} value={data.heading} onChange={(e) => s.set('heading', e.target.value)} />
          </Field>
          {!ro && <div><button type="submit" className="tb-btn ac-btn-auto" disabled={s.saving || !s.dirty}>{s.saving ? 'Saving…' : 'Save heading'}</button></div>}
        </form>
      )}
    </LoadState>
  );
}
