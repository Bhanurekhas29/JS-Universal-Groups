import { useCallback, useEffect, useState } from 'react';
import { ArrowUp, ArrowDown } from 'lucide-react';
import { api } from '../../../services/api.js';
import { PageHeader, LoadState, Field } from '../../components/ui/Field.jsx';
import { useAuth } from '../../AuthContext.jsx';
import { canDo } from '../../permissions.js';
import { useToast } from '../../ToastContext.jsx';

const TABS = [
  { key: 'strip', label: 'Top strip', fields: ['strip_text', 'strip_email'] },
  { key: 'desks', label: 'WhatsApp desks', fields: ['dubai_label', 'dubai_desk_name', 'dubai_number', 'india_label', 'india_desk_name', 'india_number', 'whatsapp_message'] },
  { key: 'button', label: 'Header button', fields: ['button_label', 'desk_menu_title'] },
  { key: 'links', label: 'Menu links', fields: [] },
];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phoneOk = (v) => /^[+\d\s().-]+$/.test(v) && v.replace(/\D/g, '').length >= 10 && v.replace(/\D/g, '').length <= 15;

// Admin > Pages > Header: edits everything the public website header shows.
export default function HeaderSettings() {
  const { admin } = useAuth();
  const toast = useToast();
  const canEdit = canDo(admin, 'header', 'edit');
  const [form, setForm] = useState(null);
  const [links, setLinks] = useState([]);
  const [snapshot, setSnapshot] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState('strip');

  const load = useCallback(() => {
    setLoading(true);
    setLoadError('');
    api.header()
      .then((d) => {
        setForm(d.header);
        setLinks(d.links);
        setSnapshot(JSON.stringify([d.header, d.links]));
        setErrors({});
      })
      .catch((e) => setLoadError(e.message))
      .finally(() => setLoading(false));
  }, []);
  useEffect(load, [load]);

  const dirty = form && JSON.stringify([form, links]) !== snapshot;

  const set = (k) => (e) => {
    const v = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm((f) => ({ ...f, [k]: v }));
    setErrors((er) => (er[k] ? { ...er, [k]: undefined } : er));
  };
  const setLink = (i, patch) => {
    setLinks((list) => list.map((l, idx) => (idx === i ? { ...l, ...patch } : l)));
    setErrors((er) => (er[`link_${links[i].page_key}`] ? { ...er, [`link_${links[i].page_key}`]: undefined } : er));
  };
  const move = (i, dir) => setLinks((list) => {
    const next = [...list];
    const j = i + dir;
    if (j < 0 || j >= next.length) return list;
    [next[i], next[j]] = [next[j], next[i]];
    return next;
  });

  function validate() {
    const e = {};
    if (form.strip_email.trim() && !EMAIL_RE.test(form.strip_email.trim())) e.strip_email = 'Enter a valid email address.';
    ['dubai', 'india'].forEach((d) => {
      const n = form[`${d}_number`].trim();
      if (n && !phoneOk(n)) e[`${d}_number`] = 'Enter a number with 10 to 15 digits, for example +971 54 206 8668.';
      if (form[`${d}_label`].trim() && !n) e[`${d}_number`] = 'Add a number, or clear the name to remove this desk.';
    });
    if (form.button_enabled) {
      if (!form.button_label.trim()) e.button_label = 'Button label is required while the button is on.';
      if (!form.dubai_number.trim() && !form.india_number.trim()) e.dubai_number = e.dubai_number || 'Add at least one desk number for the button.';
    }
    links.forEach((l) => { if (!l.label.trim()) e[`link_${l.page_key}`] = 'Link name is required.'; });
    return e;
  }

  async function onSubmit(ev) {
    ev.preventDefault();
    if (!canEdit) return;
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) {
      const first = Object.keys(e)[0];
      setTab(tabOf(first));
      setTimeout(() => document.getElementById(`hd-${first}`)?.focus(), 0);
      toast.error('Please fix the highlighted fields.');
      return;
    }
    setSaving(true);
    try {
      const d = await api.saveHeader({ ...form, links });
      toast.success(d.message);
      setForm(d.header);
      setLinks(d.links);
      setSnapshot(JSON.stringify([d.header, d.links]));
    } catch (err) {
      if (err.errors) {
        setErrors(err.errors);
        const k = Object.keys(err.errors)[0];
        if (k) setTab(tabOf(k));
      }
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  const tabOf = (k) => (k.startsWith('link_') ? 'links' : TABS.find((t) => t.fields.includes(k))?.key || 'strip');
  const tabHasError = (t) => Object.keys(errors).some((k) => errors[k] && tabOf(k) === t);
  const ro = !canEdit;

  return (
    <section className="ac-page">
      <PageHeader title="Header" description="The top strip, WhatsApp desks and menu links shown at the top of every website page. The logo and website name come from Brand & Credit." />
      <LoadState loading={loading} error={loadError} onRetry={load}>
        {form && (
          <div className="ac-seo">
            <div className="ac-tabs" role="tablist" aria-orientation="vertical" aria-label="Header sections">
              {TABS.map((t) => (
                <button key={t.key} type="button" role="tab" id={`hd-tab-${t.key}`} aria-selected={tab === t.key} aria-controls={`hd-panel-${t.key}`} className={`ac-tab${tab === t.key ? ' is-active' : ''}`} onClick={() => setTab(t.key)}>
                  {t.label}
                  {tabHasError(t.key) && <span className="ac-dot ac-dot--error" aria-label="Has errors" />}
                </button>
              ))}
            </div>
          <form onSubmit={onSubmit} noValidate>
            <div className="ac-card ac-stack" role="tabpanel" id="hd-panel-strip" aria-labelledby="hd-tab-strip" hidden={tab !== 'strip'}>
              <h3 className="ac-card-title">Top strip</h3>
              <label className="ac-switch">
                <input type="checkbox" checked={form.show_strip} disabled={ro} onChange={set('show_strip')} />
                <span>Show the top strip</span>
              </label>
              <div className="ac-grid">
                <Field id="hd-strip_text" label="Strip text" optional error={errors.strip_text} hint="Shown next to the globe icon.">
                  <input id="hd-strip_text" className="ac-input" maxLength={150} disabled={ro} value={form.strip_text} onChange={set('strip_text')} />
                </Field>
                <Field id="hd-strip_email" label="Email" optional error={errors.strip_email} hint="Opens the visitor's mail app.">
                  <input id="hd-strip_email" type="email" className="ac-input" autoCapitalize="none" disabled={ro} value={form.strip_email} onChange={set('strip_email')} />
                </Field>
              </div>
            </div>

            <div className="ac-card ac-stack" role="tabpanel" id="hd-panel-desks" aria-labelledby="hd-tab-desks" hidden={tab !== 'desks'}>
              <h3 className="ac-card-title">WhatsApp desks</h3>
              <p className="ac-hint">Each desk is shown in the top strip and in the WhatsApp button menu. Clear a desk's name to remove it.</p>
              {['dubai', 'india'].map((d) => (
                <div className="ac-grid ac-grid--3" key={d}>
                  <Field id={`hd-${d}_label`} label={`${d === 'dubai' ? 'First' : 'Second'} desk: short name`} error={errors[`${d}_label`]} hint="Shown in the strip, e.g. Dubai">
                    <input id={`hd-${d}_label`} className="ac-input" maxLength={40} disabled={ro} value={form[`${d}_label`]} onChange={set(`${d}_label`)} />
                  </Field>
                  <Field id={`hd-${d}_desk_name`} label="Desk name in the menu" error={errors[`${d}_desk_name`]} hint="e.g. Dubai WhatsApp Desk">
                    <input id={`hd-${d}_desk_name`} className="ac-input" maxLength={80} disabled={ro} value={form[`${d}_desk_name`]} onChange={set(`${d}_desk_name`)} />
                  </Field>
                  <Field id={`hd-${d}_number`} label="Phone / WhatsApp number" error={errors[`${d}_number`]} hint="With country code">
                    <input id={`hd-${d}_number`} type="tel" inputMode="tel" className="ac-input" maxLength={30} disabled={ro} value={form[`${d}_number`]} onChange={set(`${d}_number`)} />
                  </Field>
                </div>
              ))}
              <Field id="hd-whatsapp_message" label="Pre-filled WhatsApp message" optional error={errors.whatsapp_message} hint="The first message the visitor sees when WhatsApp opens. They can change it before sending.">
                <textarea id="hd-whatsapp_message" className="ac-input ac-textarea" rows={2} maxLength={300} disabled={ro} value={form.whatsapp_message} onChange={set('whatsapp_message')} />
              </Field>
            </div>

            <div className="ac-card ac-stack" role="tabpanel" id="hd-panel-button" aria-labelledby="hd-tab-button" hidden={tab !== 'button'}>
              <h3 className="ac-card-title">Header button</h3>
              <label className="ac-switch">
                <input type="checkbox" checked={form.button_enabled} disabled={ro} onChange={set('button_enabled')} />
                <span>Show the green button</span>
              </label>
              <div className="ac-grid">
                <Field id="hd-button_label" label="Button label" required={form.button_enabled} error={errors.button_label}>
                  <input id="hd-button_label" className="ac-input" maxLength={40} disabled={ro} value={form.button_label} onChange={set('button_label')} />
                </Field>
                <Field id="hd-desk_menu_title" label="Title of the desk choice" optional error={errors.desk_menu_title} hint="Shown above the desks when the button is clicked.">
                  <input id="hd-desk_menu_title" className="ac-input" maxLength={60} disabled={ro} value={form.desk_menu_title} onChange={set('desk_menu_title')} />
                </Field>
              </div>
            </div>

            <div className="ac-card ac-stack" role="tabpanel" id="hd-panel-links" aria-labelledby="hd-tab-links" hidden={tab !== 'links'}>
              <h3 className="ac-card-title">Menu links</h3>
              <p className="ac-hint">Change the name, order or visibility. The page each link opens is fixed.</p>
              <ul className="hd-links">
                {links.map((l, i) => (
                  <li key={l.page_key} className={errors[`link_${l.page_key}`] ? 'has-error' : ''}>
                    <div className="hd-link-main">
                      <input
                        id={`hd-link_${l.page_key}`}
                        className="ac-input"
                        aria-label={`Name of the ${l.page_key.replace('_', ' ')} link`}
                        maxLength={40}
                        disabled={ro}
                        value={l.label}
                        onChange={(e) => setLink(i, { label: e.target.value })}
                      />
                      {errors[`link_${l.page_key}`] && <p className="ac-error" role="alert">{errors[`link_${l.page_key}`]}</p>}
                    </div>
                    <label className="ac-switch hd-vis">
                      <input type="checkbox" checked={l.visible} disabled={ro} onChange={(e) => setLink(i, { visible: e.target.checked })} />
                      <span>Visible</span>
                    </label>
                    <div className="hd-move">
                      <button type="button" className="ac-iconbtn" aria-label={`Move ${l.label} up`} disabled={ro || i === 0} onClick={() => move(i, -1)}><ArrowUp size={18} /></button>
                      <button type="button" className="ac-iconbtn" aria-label={`Move ${l.label} down`} disabled={ro || i === links.length - 1} onClick={() => move(i, 1)}><ArrowDown size={18} /></button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            {canEdit ? (
              <div className="ac-savebar">
                <button type="submit" className="tb-btn ac-btn-auto" disabled={saving || !dirty}>{saving ? 'Saving…' : 'Save changes'}</button>
              </div>
            ) : (
              <p className="ac-hint">You have view-only access to this page.</p>
            )}
          </form>
          </div>
        )}
      </LoadState>
    </section>
  );
}
