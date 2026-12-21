import { useCallback, useEffect, useState } from 'react';
import { Info, CalendarClock } from 'lucide-react';
import { api } from '../../../services/api.js';
import { PageHeader, LoadState, Field } from '../../components/ui/Field.jsx';
import { useAuth } from '../../AuthContext.jsx';
import { canDo } from '../../permissions.js';
import { useToast } from '../../ToastContext.jsx';

const fmt = (iso) => (iso ? new Date(`${iso}T00:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : 'not yet');

// Admin > Pages > Legal Pages: the text of the popups opened from the website footer.
export default function LegalPages() {
  const { admin } = useAuth();
  const toast = useToast();
  const ro = !canDo(admin, 'legal_pages', 'edit');
  const [items, setItems] = useState(null);
  const [max, setMax] = useState(50000);
  const [snapshot, setSnapshot] = useState('');
  const [active, setActive] = useState(0);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    setLoadError('');
    api.legalPages()
      .then((d) => { setItems(d.items); setSnapshot(JSON.stringify(d.items)); setMax(d.body_max); setErrors({}); })
      .catch((e) => setLoadError(e.message))
      .finally(() => setLoading(false));
  }, []);
  useEffect(load, [load]);

  const dirty = items && JSON.stringify(items) !== snapshot;
  const patch = (k, v) => { setItems((l) => l.map((x, n) => (n === active ? { ...x, [k]: v } : x))); setErrors((e) => ({ ...e, [`${items[active].slug}_${k}`]: undefined })); };
  const tabHasError = (slug) => Object.keys(errors).some((k) => errors[k] && k.startsWith(`${slug}_`));

  async function onSubmit(ev) {
    ev.preventDefault();
    if (ro) return;
    const e = {};
    items.forEach((p) => {
      if (!p.title.trim()) e[`${p.slug}_title`] = 'Title is required.';
      if (p.body.length > max) e[`${p.slug}_body`] = `Text is too long (limit ${max} characters).`;
    });
    setErrors(e);
    const first = Object.keys(e)[0];
    if (first) { setActive(items.findIndex((p) => first.startsWith(p.slug))); toast.error('Please fix the highlighted fields.'); return; }
    setSaving(true);
    try {
      const d = await api.saveLegalPages({ items });
      setItems(d.items);
      setSnapshot(JSON.stringify(d.items));
      toast.success('Legal pages saved');
    } catch (err) {
      if (err.errors) setErrors(err.errors);
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  const p = items && items[active];
  return (
    <section className="ac-page">
      <PageHeader title="Legal Pages" description="Privacy Policy, Terms of Service and Disclaimer. Each opens as a popup when a visitor taps its link in the website footer." />
      <LoadState loading={loading} error={loadError} onRetry={load}>
        {p && (
          <div className="ac-seo">
            <div className="ac-tabs" role="tablist" aria-orientation="vertical" aria-label="Legal pages">
              {items.map((x, i) => (
                <button key={x.slug} type="button" role="tab" aria-selected={active === i} className={`ac-tab${active === i ? ' is-active' : ''}`} onClick={() => setActive(i)}>
                  {x.title || x.slug}
                  {tabHasError(x.slug) && <span className="ac-dot ac-dot--error" aria-label="Has errors" />}
                  {!x.visible && <span className="ac-hint"> (hidden)</span>}
                </button>
              ))}
            </div>
            <form onSubmit={onSubmit} noValidate>
              <div className="ac-card ac-stack" role="tabpanel">
                <h3 className="ac-card-title">{p.title || 'Legal page'}</h3>
                <label className="ac-switch">
                  <input type="checkbox" checked={p.visible} disabled={ro} onChange={(e) => patch('visible', e.target.checked)} />
                  <span>Visible on the website</span>
                </label>
                <label className="ac-switch">
                  <input type="checkbox" checked={p.show_date} disabled={ro} onChange={(e) => patch('show_date', e.target.checked)} />
                  <span>Show "Last updated" date in the popup</span>
                </label>
                <p className="ac-hint">{p.visible ? 'Its link shows in the website footer.' : 'Hidden: its link is removed from the website footer and the popup will not open.'}</p>
                <Field id={`lg-title-${p.slug}`} label="Title" error={errors[`${p.slug}_title`]}>
                  <input id={`lg-title-${p.slug}`} className="ac-input" maxLength={100} disabled={ro} value={p.title} onChange={(e) => patch('title', e.target.value)} />
                </Field>
                <Field id={`lg-body-${p.slug}`} label="Text" error={errors[`${p.slug}_body`]}>
                  <textarea id={`lg-body-${p.slug}`} className="ac-input ac-textarea" rows={16} disabled={ro} value={p.body} onChange={(e) => patch('body', e.target.value)} />
                </Field>
                <div className="lgl-help" role="note">
                  <p className="lgl-help-title"><Info size={18} aria-hidden="true" />How to format the text</p>
                  <ul className="lgl-help-list">
                    <li><code>## Heading</code><span>Starts a bold heading</span></li>
                    <li><code>- Item</code><span>Makes a bullet point</span></li>
                    <li><code>Blank line</code><span>Starts a new paragraph</span></li>
                  </ul>
                </div>
                <div className="lgl-date">
                  <CalendarClock size={18} aria-hidden="true" />
                  <p><strong>Last updated: {fmt(p.updated_on)}</strong><br />Changes by itself whenever you save a new title or text. Untick "Show Last updated date" above to hide it from visitors.</p>
                </div>
              </div>
              {!ro ? (
                <div className="ac-savebar">
                  <button type="submit" className="tb-btn ac-btn-auto" disabled={saving || !dirty}>{saving ? 'Saving…' : 'Save changes'}</button>
                </div>
              ) : <p className="ac-hint">You have view-only access to this page.</p>}
            </form>
          </div>
        )}
      </LoadState>
    </section>
  );
}
