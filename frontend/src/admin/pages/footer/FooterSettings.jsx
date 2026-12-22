import { useCallback, useEffect, useState } from 'react';
import { ArrowUp, ArrowDown, Trash2, Plus } from 'lucide-react';
import { api } from '../../../services/api.js';
import { PageHeader, LoadState, Field } from '../../components/ui/Field.jsx';
import { useAuth } from '../../AuthContext.jsx';
import { canDo } from '../../permissions.js';
import { useToast } from '../../ToastContext.jsx';
import { usePaging } from '../../components/ui/Pagination.jsx';

const TABS = [
  { key: 'brand', label: 'About & badges' },
  { key: 'quick', label: 'Quick links' },
  { key: 'destinations', label: 'Destinations' },
  { key: 'offices', label: 'Offices & hours' },
  { key: 'social', label: 'Social media' },
  { key: 'bottom', label: 'Bottom bar' },
];
const SOCIAL = [['youtube', 'YouTube'], ['facebook', 'Facebook'], ['instagram', 'Instagram'], ['twitter', 'X (Twitter)'], ['linkedin', 'LinkedIn'], ['google', 'Google']];
const TEXT_TAB = {
  description: 'brand', quick_links_title: 'quick', destinations_title: 'destinations',
  offices_title: 'offices', first_office_text: 'offices', second_office_text: 'offices', hours_text: 'offices', copyright_text: 'bottom',
  social_youtube: 'social', social_facebook: 'social', social_instagram: 'social', social_twitter: 'social', social_linkedin: 'social', social_google: 'social',
};
const KIND_TAB = { badge: 'brand', quick: 'quick', destination: 'destinations', legal: 'bottom' };
const CUSTOM = '__custom';
const URL_RE = /^(https?:\/\/\S+|\/[A-Za-z0-9/_\-.?=&#%]*)$/i;

const blank = {
  badge: () => ({ label: '', tone: 'gold', visible: true }),
  quick: () => ({ label: '', target_type: 'page', page_key: 'home', url: '', visible: true }),
  destination: () => ({ label: '' }),
  legal: () => ({ label: '', target_type: 'page', page_key: 'privacy_policy', url: '', visible: true }),
};

// Admin > Pages > Footer: edits everything the public website footer shows.
export default function FooterSettings() {
  const { admin } = useAuth();
  const toast = useToast();
  const canEdit = canDo(admin, 'footer', 'edit');
  const [form, setForm] = useState(null);
  const [items, setItems] = useState(null);
  const [pages, setPages] = useState([]);
  const [limits, setLimits] = useState({});
  const [contacts, setContacts] = useState({});
  const [snapshot, setSnapshot] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState('brand');
  const paging = usePaging();

  const apply = (d) => {
    setForm(d.footer);
    setItems(d.items);
    setSnapshot(JSON.stringify([d.footer, d.items]));
    setErrors({});
  };
  const load = useCallback(() => {
    setLoading(true);
    setLoadError('');
    api.footer()
      .then((d) => { apply(d); setPages(d.pages); setLimits(d.limits); setContacts(d.contacts); })
      .catch((e) => setLoadError(e.message))
      .finally(() => setLoading(false));
  }, []);
  useEffect(load, [load]);

  const dirty = form && JSON.stringify([form, items]) !== snapshot;
  const ro = !canEdit;
  const clearErr = (...keys) => setErrors((er) => { const n = { ...er }; keys.forEach((k) => delete n[k]); return n; });

  const set = (k) => (e) => { setForm((f) => ({ ...f, [k]: e.target.value })); clearErr(k); };

  const patchItem = (kind, i, patch) => { setItems((it) => ({ ...it, [kind]: it[kind].map((x, n) => (n === i ? { ...x, ...patch } : x)) })); clearErr(`${kind}_${i}`, `${kind}_${i}_target`); };
  // Errors are keyed by position, so any add/move/remove clears the old list errors to avoid pointing at the wrong row
  const resetListErrors = (kind) => setErrors((er) => Object.fromEntries(Object.entries(er).filter(([k]) => !k.startsWith(`${kind}_`))));
  const move = (kind, i, dir) => {
    setItems((it) => {
      const list = [...it[kind]]; const j = i + dir;
      if (j < 0 || j >= list.length) return it;
      [list[i], list[j]] = [list[j], list[i]];
      return { ...it, [kind]: list };
    });
    resetListErrors(kind);
  };
  const remove = (kind, i) => { setItems((it) => ({ ...it, [kind]: it[kind].filter((_, n) => n !== i) })); resetListErrors(kind); };
  const add = (kind) => { paging.gotoLast(kind, items[kind].length + 1); setItems((it) => ({ ...it, [kind]: [...it[kind], blank[kind]()] })); resetListErrors(kind); setTimeout(() => document.getElementById(`ft-${kind}_${items[kind].length}`)?.focus(), 0); };

  const tabOf = (k) => TEXT_TAB[k] || KIND_TAB[k.split('_')[0]] || 'brand';
  const tabHasError = (t) => Object.keys(errors).some((k) => errors[k] && tabOf(k) === t);

  function validate() {
    const e = {};
    Object.entries({ description: 500, quick_links_title: 60, destinations_title: 60, offices_title: 60, first_office_text: 80, second_office_text: 80, hours_text: 120, copyright_text: 200 })
      .forEach(([k, max]) => { if (form[k].length > max) e[k] = `Must be ${max} characters or fewer.`; });
    SOCIAL.forEach(([k, name]) => {
      const u = (form[`social_${k}`] || '').trim();
      if (u && !/^https?:\/\/\S+\.\S+/i.test(u)) e[`social_${k}`] = `Enter the full ${name} link starting with https://`;
    });
    Object.keys(items).forEach((kind) => items[kind].forEach((it, i) => {
      if (!it.label.trim()) e[`${kind}_${i}`] = kind === 'destination' ? 'Country name is required.' : 'Name is required.';
      if (kind === 'quick' || kind === 'legal') {
        if (it.target_type === 'custom' && !URL_RE.test(it.url.trim())) e[`${kind}_${i}_target`] = 'Enter a full web address starting with https:// (or a path like /about).';
      }
    }));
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
      const m = first.match(/^(\w+?)_(\d+)/);
      if (m) paging.gotoIndex(m[1], Number(m[2]));
      setTimeout(() => document.getElementById(`ft-${first}`)?.focus(), 0);
      toast.error('Please fix the highlighted fields.');
      return;
    }
    setSaving(true);
    try {
      const d = await api.saveFooter({ ...form, items });
      toast.success(d.message);
      apply(d);
    } catch (err) {
      if (err.errors) {
        setErrors(err.errors);
        const k = Object.keys(err.errors)[0];
        if (k) { setTab(tabOf(k)); const m = k.match(/^(\w+?)_(\d+)/); if (m) paging.gotoIndex(m[1], Number(m[2])); }
      }
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  const Controls = ({ kind, i, last }) => (
    <div className="hd-move">
      <button type="button" className="ac-iconbtn" aria-label="Move up" disabled={ro || i === 0} onClick={() => move(kind, i, -1)}><ArrowUp size={18} /></button>
      <button type="button" className="ac-iconbtn" aria-label="Move down" disabled={ro || last} onClick={() => move(kind, i, 1)}><ArrowDown size={18} /></button>
      <button type="button" className="ac-iconbtn ac-iconbtn--danger" aria-label="Remove" disabled={ro} onClick={() => remove(kind, i)}><Trash2 size={18} /></button>
    </div>
  );
  const Visible = ({ kind, i, it }) => (
    <label className="ac-switch hd-vis">
      <input type="checkbox" checked={it.visible} disabled={ro} onChange={(e) => patchItem(kind, i, { visible: e.target.checked })} />
      <span>Visible</span>
    </label>
  );
  const AddBtn = ({ kind, label }) => (items[kind].length < (limits[kind] || 99) ? (
    <button type="button" className="ft-add" disabled={ro} onClick={() => add(kind)}><Plus size={18} aria-hidden="true" />{label}</button>
  ) : <p className="ac-hint">You can add up to {limits[kind]} items here.</p>);

  const linkList = (kind, addLabel) => (
    <>
      <ul className="hd-links">
        {items[kind].slice(...paging.slice(kind, items[kind].length)).map((it, k) => { const i = paging.slice(kind, items[kind].length)[0] + k; return (
          <li key={i} className={`ft-row${errors[`${kind}_${i}`] || errors[`${kind}_${i}_target`] ? ' has-error' : ''}`}>
            <div className="hd-link-main ft-fields">
              <div>
                <input id={`ft-${kind}_${i}`} className="ac-input" aria-label="Link name" placeholder="Link name" maxLength={80} disabled={ro} value={it.label} onChange={(e) => patchItem(kind, i, { label: e.target.value })} />
                {errors[`${kind}_${i}`] && <p className="ac-error" role="alert">{errors[`${kind}_${i}`]}</p>}
              </div>
              <div>
                <select id={`ft-${kind}_${i}_target`} className="ac-input ac-select" aria-label="Opens" disabled={ro}
                  value={it.target_type === 'custom' ? CUSTOM : it.page_key}
                  onChange={(e) => (e.target.value === CUSTOM ? patchItem(kind, i, { target_type: 'custom' }) : patchItem(kind, i, { target_type: 'page', page_key: e.target.value }))}>
                  {pages.map((p) => <option key={p.key} value={p.key}>{p.label}</option>)}
                  <option value={CUSTOM}>Custom link…</option>
                </select>
                {it.target_type === 'custom' && (
                  <input className="ac-input ft-url" aria-label="Custom link address" placeholder="https://example.com" autoCapitalize="none" maxLength={300} disabled={ro} value={it.url} onChange={(e) => patchItem(kind, i, { url: e.target.value })} />
                )}
                {errors[`${kind}_${i}_target`] && <p className="ac-error" role="alert">{errors[`${kind}_${i}_target`]}</p>}
              </div>
            </div>
            <Visible kind={kind} i={i} it={it} />
            <Controls kind={kind} i={i} last={i === items[kind].length - 1} />
          </li>
        ); })}
        {items[kind].length === 0 && <li className="ac-hint">Nothing here yet.</li>}
      </ul>
      {paging.bar(kind, items[kind].length)}
      <AddBtn kind={kind} label={addLabel} />
    </>
  );

  return (
    <section className="ac-page">
      <PageHeader title="Footer" description="Everything shown at the bottom of every website page. The logo and website name come from Brand & Credit." />
      <LoadState loading={loading} error={loadError} onRetry={load}>
        {form && items && (
          <div className="ac-seo">
            <div className="ac-tabs" role="tablist" aria-orientation="vertical" aria-label="Footer sections">
              {TABS.map((t) => (
                <button key={t.key} type="button" role="tab" id={`ft-tab-${t.key}`} aria-selected={tab === t.key} aria-controls={`ft-panel-${t.key}`} className={`ac-tab${tab === t.key ? ' is-active' : ''}`} onClick={() => setTab(t.key)}>
                  {t.label}
                  {tabHasError(t.key) && <span className="ac-dot ac-dot--error" aria-label="Has errors" />}
                </button>
              ))}
            </div>
            <form onSubmit={onSubmit} noValidate>
              <div className="ac-card ac-stack" role="tabpanel" id="ft-panel-brand" aria-labelledby="ft-tab-brand" hidden={tab !== 'brand'}>
                <h3 className="ac-card-title">About &amp; badges</h3>
                <Field id="ft-description" label="Description" optional error={errors.description} hint="Shown under the logo and name.">
                  <textarea id="ft-description" className="ac-input ac-textarea" rows={4} maxLength={500} disabled={ro} value={form.description} onChange={set('description')} />
                </Field>
                <h4 className="ft-sub">Badges</h4>
                <ul className="hd-links">
                  {items.badge.map((it, i) => (
                    <li key={i} className={errors[`badge_${i}`] ? 'has-error' : ''}>
                      <div className="hd-link-main ft-fields">
                        <div>
                          <input id={`ft-badge_${i}`} className="ac-input" aria-label="Badge text" placeholder="Badge text" maxLength={80} disabled={ro} value={it.label} onChange={(e) => patchItem('badge', i, { label: e.target.value })} />
                          {errors[`badge_${i}`] && <p className="ac-error" role="alert">{errors[`badge_${i}`]}</p>}
                        </div>
                        <select className="ac-input ac-select" aria-label="Badge colour" disabled={ro} value={it.tone} onChange={(e) => patchItem('badge', i, { tone: e.target.value })}>
                          <option value="gold">Gold outline</option>
                          <option value="blue">Blue outline</option>
                        </select>
                      </div>
                      <Visible kind="badge" i={i} it={it} />
                      <Controls kind="badge" i={i} last={i === items.badge.length - 1} />
                    </li>
                  ))}
                  {items.badge.length === 0 && <li className="ac-hint">No badges.</li>}
                </ul>
                <AddBtn kind="badge" label="Add badge" />
              </div>

              <div className="ac-card ac-stack" role="tabpanel" id="ft-panel-quick" aria-labelledby="ft-tab-quick" hidden={tab !== 'quick'}>
                <h3 className="ac-card-title">Quick links</h3>
                <Field id="ft-quick_links_title" label="Section title" optional error={errors.quick_links_title}>
                  <input id="ft-quick_links_title" className="ac-input" maxLength={60} disabled={ro} value={form.quick_links_title} onChange={set('quick_links_title')} />
                </Field>
                <p className="ac-hint">Pick which website page each link opens. Pages that are not built yet show a simple &ldquo;coming soon&rdquo; page.</p>
                {linkList('quick', 'Add link')}
              </div>

              <div className="ac-card ac-stack" role="tabpanel" id="ft-panel-destinations" aria-labelledby="ft-tab-destinations" hidden={tab !== 'destinations'}>
                <h3 className="ac-card-title">Destinations</h3>
                <Field id="ft-destinations_title" label="Section title" optional error={errors.destinations_title}>
                  <input id="ft-destinations_title" className="ac-input" maxLength={60} disabled={ro} value={form.destinations_title} onChange={set('destinations_title')} />
                </Field>
                <ul className="hd-links">
                  {items.destination.slice(...paging.slice('destination', items.destination.length)).map((it, k) => { const i = paging.slice('destination', items.destination.length)[0] + k; return (
                    <li key={i} className={errors[`destination_${i}`] ? 'has-error' : ''}>
                      <div className="hd-link-main">
                        <input id={`ft-destination_${i}`} className="ac-input" aria-label="Country name" placeholder="Country name" maxLength={80} disabled={ro} value={it.label} onChange={(e) => patchItem('destination', i, { label: e.target.value })} />
                        {errors[`destination_${i}`] && <p className="ac-error" role="alert">{errors[`destination_${i}`]}</p>}
                      </div>
                      <Controls kind="destination" i={i} last={i === items.destination.length - 1} />
                    </li>
                  ); })}
                  {items.destination.length === 0 && <li className="ac-hint">No countries.</li>}
                </ul>
                {paging.bar('destination', items.destination.length)}
                <AddBtn kind="destination" label="Add country" />
              </div>

              <div className="ac-card ac-stack" role="tabpanel" id="ft-panel-offices" aria-labelledby="ft-tab-offices" hidden={tab !== 'offices'}>
                <h3 className="ac-card-title">Offices &amp; hours</h3>
                <p className="ac-hint">The phone numbers and email come from the <strong>Header</strong> page, so they are changed in one place. Now showing: {contacts.first || 'no first number'}, {contacts.second || 'no second number'}, {contacts.email || 'no email'}.</p>
                <Field id="ft-offices_title" label="Section title" optional error={errors.offices_title}>
                  <input id="ft-offices_title" className="ac-input" maxLength={60} disabled={ro} value={form.offices_title} onChange={set('offices_title')} />
                </Field>
                <div className="ac-grid">
                  <Field id="ft-first_office_text" label="Label under the first number" optional error={errors.first_office_text}>
                    <input id="ft-first_office_text" className="ac-input" maxLength={80} disabled={ro} value={form.first_office_text} onChange={set('first_office_text')} />
                  </Field>
                  <Field id="ft-second_office_text" label="Label under the second number" optional error={errors.second_office_text}>
                    <input id="ft-second_office_text" className="ac-input" maxLength={80} disabled={ro} value={form.second_office_text} onChange={set('second_office_text')} />
                  </Field>
                </div>
                <Field id="ft-hours_text" label="Support hours" optional error={errors.hours_text} hint="Shown with a clock icon.">
                  <input id="ft-hours_text" className="ac-input" maxLength={120} disabled={ro} value={form.hours_text} onChange={set('hours_text')} />
                </Field>
              </div>

              <div className="ac-card ac-stack" role="tabpanel" id="ft-panel-social" aria-labelledby="ft-tab-social" hidden={tab !== 'social'}>
                <h3 className="ac-card-title">Social media</h3>
                <p className="ac-hint">Paste the full page link for each platform. An icon shows in the website footer only when its link is filled in. Leave a box empty to hide that icon.</p>
                {SOCIAL.map(([k, name]) => (
                  <Field key={k} id={`ft-social_${k}`} label={name} optional error={errors[`social_${k}`]}>
                    <input id={`ft-social_${k}`} type="url" inputMode="url" autoCapitalize="none" className="ac-input" maxLength={300} placeholder={k === 'google' ? 'https://share.google/yourbusiness' : `https://www.${k === 'twitter' ? 'x' : k}.com/yourpage`} disabled={ro} value={form[`social_${k}`] || ''} onChange={set(`social_${k}`)} />
                  </Field>
                ))}
              </div>

              <div className="ac-card ac-stack" role="tabpanel" id="ft-panel-bottom" aria-labelledby="ft-tab-bottom" hidden={tab !== 'bottom'}>
                <h3 className="ac-card-title">Bottom bar</h3>
                <Field id="ft-copyright_text" label="Copyright text" optional error={errors.copyright_text} hint="Type {year} where the current year should appear. It updates by itself every year.">
                  <input id="ft-copyright_text" className="ac-input" maxLength={200} disabled={ro} value={form.copyright_text} onChange={set('copyright_text')} />
                </Field>
                <h4 className="ft-sub">Legal links</h4>
                {linkList('legal', 'Add legal link')}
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
