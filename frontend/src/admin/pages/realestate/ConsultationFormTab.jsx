import { useCallback, useEffect, useState } from 'react';
import { ArrowUp, ArrowDown, Trash2, Plus } from 'lucide-react';
import { api } from '../../../services/api.js';
import { LoadState, Field } from '../../components/ui/Field.jsx';
import { useAuth } from '../../AuthContext.jsx';
import { canDo } from '../../permissions.js';
import { useToast } from '../../ToastContext.jsx';
import { usePaging } from '../../components/ui/Pagination.jsx';

// [key, label, max length, required]
const FIELDS = [
  ['heading', 'Heading', 200, true], ['subtitle', 'Line under the heading', 400, false],
  ['name_label', 'Full name: label', 60, true], ['name_hint', 'Full name: placeholder', 80, false],
  ['phone_label', 'Phone: label', 60, true], ['phone_hint', 'Phone: placeholder', 80, false],
  ['type_label', 'Property type: label', 80, true],
  ['locality_label', 'Locality: label', 80, false], ['locality_hint', 'Locality: placeholder', 80, false],
  ['budget_label', 'Budget: label', 80, false], ['budget_hint', 'Budget: placeholder', 80, false],
  ['consent_text', 'Consent line', 300, false], ['consent_link_label', 'Consent link text (opens the Privacy Policy)', 60, false],
  ['email_label', 'Email: label', 60, true], ['email_hint', 'Email: placeholder', 80, false],
  ['btn_label', 'Send button text', 60, true],
  ['success_title', 'Thank-you title', 100, true], ['success_text', 'Thank-you message', 300, true], ['again_label', '“Submit another” button text', 60, true],
];

// Admin > Pages > Real Estate > Consultation Form: texts of the enquiry form and the property type choices.
export default function ConsultationFormTab() {
  const { admin } = useAuth();
  const toast = useToast();
  const ro = !canDo(admin, 'real_estate', 'edit');
  const [form, setForm] = useState(null);
  const [types, setTypes] = useState([]);
  const [locs, setLocs] = useState([]);
  const [buds, setBuds] = useState([]);
  const [consentOn, setConsentOn] = useState(true);
  const [maxOpts, setMaxOpts] = useState(50);
  const [maxTypes, setMaxTypes] = useState(50);
  const [snapshot, setSnapshot] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);
  const paging = usePaging();

  const apply = (d) => {
    const f = {}; FIELDS.forEach(([k]) => { f[k] = String(d.section[k] ?? ''); });
    setForm(f); setTypes(d.types); setLocs(d.localities); setBuds(d.budgets); setConsentOn(!!d.section.consent_enabled);
    setSnapshot(JSON.stringify([f, d.types, d.localities, d.budgets, !!d.section.consent_enabled])); setErrors({});
  };
  const load = useCallback(() => {
    setLoading(true);
    setLoadError('');
    api.realEstateForm().then((d) => { apply(d); setMaxTypes(d.max_types); setMaxOpts(d.max_options); }).catch((e) => setLoadError(e.message)).finally(() => setLoading(false));
  }, []);
  useEffect(load, [load]);

  const dirty = form && JSON.stringify([form, types, locs, buds, consentOn]) !== snapshot;
  const clearErr = (k) => setErrors((er) => { const n = { ...er }; delete n[k]; return n; });
  const resetTypeErrors = () => setErrors((er) => Object.fromEntries(Object.entries(er).filter(([k]) => !k.startsWith('type_'))));
  const setText = (k) => (e) => { setForm((f) => ({ ...f, [k]: e.target.value })); clearErr(k); };

  const patch = (i, p) => { setTypes((l) => l.map((c, n) => (n === i ? { ...c, ...p } : c))); clearErr(`type_${i}_label`); };
  const move = (i, d) => { setTypes((l) => { const n = [...l]; const j = i + d; if (j < 0 || j >= n.length) return l; [n[i], n[j]] = [n[j], n[i]]; return n; }); resetTypeErrors(); };
  const remove = (i) => { setTypes((l) => l.filter((_, n) => n !== i)); resetTypeErrors(); };
  const add = () => { paging.gotoLast('types', types.length + 1); setTypes((l) => [...l, { label: '', visible: true }]); resetTypeErrors(); setTimeout(() => document.getElementById(`rf-type_${types.length}_label`)?.focus(), 0); };

  function validate() {
    const e = {};
    FIELDS.forEach(([k, , , req]) => { if (req && !form[k].trim()) e[k] = 'Required.'; });
    types.forEach((c, i) => { if (!c.label.trim()) e[`type_${i}_label`] = 'Choice text is required.'; });
    locs.forEach((c, i) => { if (!c.label.trim()) e[`locality_${i}_label`] = 'Choice text is required.'; });
    buds.forEach((c, i) => { if (!c.label.trim()) e[`budget_${i}_label`] = 'Choice text is required.'; });
    return e;
  }
  const showErrors = (e) => {
    setErrors(e);
    const first = Object.keys(e)[0];
    const m = first?.match(/^type_(\d+)/); if (m) paging.gotoIndex('types', Number(m[1]));
    const o = first?.match(/^(locality|budget)_/); if (o) setTimeout(() => document.getElementById(`rf-${first}`)?.scrollIntoView({ block: 'center' }), 0);
    return first;
  };

  async function onSubmit(ev) {
    ev.preventDefault();
    if (ro) return;
    const e = validate();
    if (Object.keys(e).length) {
      const first = showErrors(e);
      setTimeout(() => document.getElementById(`rf-${first}`)?.focus(), 0);
      toast.error('Please fix the highlighted fields.');
      return;
    }
    setSaving(true);
    try {
      const d = await api.saveRealEstateForm({ ...form, types, localities: locs, budgets: buds, consent_enabled: consentOn });
      toast.success(d.message);
      apply(d);
    } catch (err) {
      if (err.errors) showErrors(err.errors);
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  const field = ([k, label, max, req], extra = {}) => (
    <Field key={k} id={`rf-${k}`} label={label} required={req} optional={!req} error={errors[k]}>
      {extra.area
        ? <textarea id={`rf-${k}`} className="ac-input ac-textarea" rows={3} maxLength={max} disabled={ro} value={form[k]} onChange={setText(k)} />
        : <input id={`rf-${k}`} className="ac-input" maxLength={max} disabled={ro} value={form[k]} onChange={setText(k)} />}
    </Field>
  );
  const by = Object.fromEntries(FIELDS.map((f) => [f[0], f]));
  const [from] = form ? paging.slice('types', types.length) : [0];

  return (
    <LoadState loading={loading} error={loadError} onRetry={load}>
      {form && (
        <form onSubmit={onSubmit} noValidate>
          <div className="ac-card ac-stack">
            <h3 className="ac-card-title">Section text</h3>
            {field(by.heading)}
            {field(by.subtitle, { area: true })}
          </div>

          <div className="ac-card ac-stack">
            <h3 className="ac-card-title">Form labels</h3>
            <p className="ac-hint">Name, phone, property type and email are required for the visitor. Locality and budget are optional for the visitor. The placeholder is the grey example text inside a field.</p>
            <div className="ac-grid">{field(by.name_label)}{field(by.name_hint)}</div>
            <div className="ac-grid">{field(by.phone_label)}{field(by.phone_hint)}</div>
            {field(by.type_label)}
            <div className="ac-grid">{field(by.locality_label)}{field(by.locality_hint)}</div>
            <div className="ac-grid">{field(by.budget_label)}{field(by.budget_hint)}</div>
            <div className="ac-grid">{field(by.email_label)}{field(by.email_hint)}</div>
            {field(by.btn_label)}
          </div>

          <div className="ac-card ac-stack">
            <h3 className="ac-card-title">Property type choices</h3>
            <p className="ac-hint">The choices in the “Preferred property type” dropdown. Hide a choice to remove it from the website without deleting it. Enquiries are saved in the Enquiries page with the chosen type.</p>
            <ul className="hd-links">
              {types.slice(...paging.slice('types', types.length)).map((c, k) => {
                const i = from + k;
                return (
                  <li key={i} className={errors[`type_${i}_label`] ? 'has-error' : ''}>
                    <div className="hd-link-main">
                      <input id={`rf-type_${i}_label`} className="ac-input" aria-label="Choice text" placeholder="e.g. Coimbatore Residential Villas" maxLength={150} disabled={ro} value={c.label} onChange={(e) => patch(i, { label: e.target.value })} />
                      {errors[`type_${i}_label`] && <p className="ac-error" role="alert">{errors[`type_${i}_label`]}</p>}
                    </div>
                    <label className="ac-switch hd-vis"><input type="checkbox" checked={c.visible} disabled={ro} onChange={(e) => patch(i, { visible: e.target.checked })} /><span>Visible</span></label>
                    <div className="hd-move">
                      <button type="button" className="ac-iconbtn" aria-label="Move up" disabled={ro || i === 0} onClick={() => move(i, -1)}><ArrowUp size={18} /></button>
                      <button type="button" className="ac-iconbtn" aria-label="Move down" disabled={ro || i === types.length - 1} onClick={() => move(i, 1)}><ArrowDown size={18} /></button>
                      <button type="button" className="ac-iconbtn ac-iconbtn--danger" aria-label="Remove" disabled={ro} onClick={() => remove(i)}><Trash2 size={18} /></button>
                    </div>
                  </li>
                );
              })}
              {types.length === 0 && <li className="ac-hint">No choices. The form cannot be sent until at least one visible choice exists, so add one.</li>}
            </ul>
            {paging.bar('types', types.length)}
            {types.length < maxTypes ? (
              <button type="button" className="ft-add" disabled={ro} onClick={add}><Plus size={18} aria-hidden="true" />Add choice</button>
            ) : <p className="ac-hint">You can add up to {maxTypes} choices.</p>}
          </div>

          {[['locality', 'Locality choices', 'The choices in the “Preferred Locality” dropdown. With no visible choice, the field is hidden on the website.', locs, setLocs],
            ['budget', 'Budget range choices', 'The choices in the “Budget Range” dropdown. With no visible choice, the field is hidden on the website.', buds, setBuds]].map(([kind, title, hint, list, setList]) => {
            const upd = (i, p) => { setList((l) => l.map((c, n) => (n === i ? { ...c, ...p } : c))); clearErr(`${kind}_${i}_label`); };
            const mv = (i, d) => setList((l) => { const n = [...l]; const j = i + d; if (j < 0 || j >= n.length) return l; [n[i], n[j]] = [n[j], n[i]]; return n; });
            return (
              <div className="ac-card ac-stack" key={kind}>
                <h3 className="ac-card-title">{title}</h3>
                <p className="ac-hint">{hint}</p>
                <ul className="hd-links">
                  {list.map((c, i) => (
                    <li key={i} className={errors[`${kind}_${i}_label`] ? 'has-error' : ''}>
                      <div className="hd-link-main">
                        <input id={`rf-${kind}_${i}_label`} className="ac-input" aria-label="Choice text" maxLength={150} disabled={ro} value={c.label} onChange={(e) => upd(i, { label: e.target.value })} />
                        {errors[`${kind}_${i}_label`] && <p className="ac-error" role="alert">{errors[`${kind}_${i}_label`]}</p>}
                      </div>
                      <label className="ac-switch hd-vis"><input type="checkbox" checked={c.visible} disabled={ro} onChange={(e) => upd(i, { visible: e.target.checked })} /><span>Visible</span></label>
                      <div className="hd-move">
                        <button type="button" className="ac-iconbtn" aria-label="Move up" disabled={ro || i === 0} onClick={() => mv(i, -1)}><ArrowUp size={18} /></button>
                        <button type="button" className="ac-iconbtn" aria-label="Move down" disabled={ro || i === list.length - 1} onClick={() => mv(i, 1)}><ArrowDown size={18} /></button>
                        <button type="button" className="ac-iconbtn ac-iconbtn--danger" aria-label="Remove" disabled={ro} onClick={() => setList((l) => l.filter((_, n) => n !== i))}><Trash2 size={18} /></button>
                      </div>
                    </li>
                  ))}
                  {list.length === 0 && <li className="ac-hint">No choices. This field is hidden on the website.</li>}
                </ul>
                {list.length < maxOpts
                  ? <button type="button" className="ft-add" disabled={ro} onClick={() => { setList((l) => [...l, { label: '', visible: true }]); setTimeout(() => document.getElementById(`rf-${kind}_${list.length}_label`)?.focus(), 0); }}><Plus size={18} aria-hidden="true" />Add choice</button>
                  : <p className="ac-hint">You can add up to {maxOpts} choices.</p>}
              </div>
            );
          })}

          <div className="ac-card ac-stack">
            <h3 className="ac-card-title">Consent tick box</h3>
            <label className="ac-switch"><input type="checkbox" checked={consentOn} disabled={ro} onChange={(e) => setConsentOn(e.target.checked)} /><span>Show the consent tick box (the visitor must tick it to send)</span></label>
            {field(by.consent_text, { area: true })}
            {field(by.consent_link_label)}
          </div>

          <div className="ac-card ac-stack">
            <h3 className="ac-card-title">After sending</h3>
            {field(by.success_title)}
            {field(by.success_text, { area: true })}
            {field(by.again_label)}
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
