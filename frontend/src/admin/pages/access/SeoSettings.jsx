import { useCallback, useEffect, useState } from 'react';
import { api } from '../../../services/api.js';
import { seoItems } from '../../config/menu.js';
import { PageHeader, LoadState, Field, Counter } from '../../components/ui/Field.jsx';
import { useToast } from '../../ToastContext.jsx';

const LIMITS = { meta_title: 70, meta_description: 200, primary_keywords: 500, secondary_keywords: 500 };

export default function SeoSettings() {
  const toast = useToast();
  const [saved, setSaved] = useState(null);
  const [values, setValues] = useState(null);
  const [active, setActive] = useState(seoItems[0].key);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    setLoadError('');
    api.seo()
      .then((d) => { setSaved(d.pages); setValues(d.pages); })
      .catch((e) => setLoadError(e.message))
      .finally(() => setLoading(false));
  }, []);
  useEffect(load, [load]);

  const isDirty = (key) => values && saved && JSON.stringify(values[key]) !== JSON.stringify(saved[key]);
  const current = values?.[active];

  const set = (field) => (e) => {
    setValues((v) => ({ ...v, [active]: { ...v[active], [field]: e.target.value } }));
    setErrors((er) => (er[field] ? { ...er, [field]: undefined } : er));
  };

  function switchTab(key) {
    setActive(key);
    setErrors({});
  }

  async function onSubmit(ev) {
    ev.preventDefault();
    const e = {};
    Object.keys(LIMITS).forEach((f) => {
      if (current[f].length > LIMITS[f]) e[f] = `Must be ${LIMITS[f]} characters or fewer.`;
    });
    setErrors(e);
    if (Object.keys(e).length) return;
    setSaving(true);
    try {
      const d = await api.saveSeo({ page_key: active, ...current });
      toast.success(d.message);
      setSaved((s) => ({ ...s, [active]: { ...current } }));
    } catch (err) {
      if (err.errors) setErrors(err.errors);
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  const label = seoItems.find((i) => i.key === active)?.label;

  return (
    <section className="ac-page">
      <PageHeader title="SEO Settings" description="Meta title, description and keywords for each page. Every field is optional." />
      <LoadState loading={loading} error={loadError} onRetry={load}>
        {values && (
          <div className="ac-seo">
            <div className="ac-tabs" role="tablist" aria-orientation="vertical" aria-label="Website pages">
              {seoItems.map((i) => (
                <button
                  key={i.key}
                  type="button"
                  role="tab"
                  id={`seo-tab-${i.key}`}
                  aria-selected={active === i.key}
                  aria-controls="seo-panel"
                  className={`ac-tab${active === i.key ? ' is-active' : ''}`}
                  onClick={() => switchTab(i.key)}
                >
                  {i.label}
                  {isDirty(i.key) && <span className="ac-dot" title="Unsaved changes" aria-label="Unsaved changes" />}
                </button>
              ))}
            </div>

            <form className="ac-card ac-stack" id="seo-panel" role="tabpanel" aria-labelledby={`seo-tab-${active}`} onSubmit={onSubmit} noValidate>
              <h3 className="ac-card-title">{label} page</h3>

              <Field id="seo-title" label="Meta title" optional error={errors.meta_title} counter={<Counter value={current.meta_title} max={LIMITS.meta_title} good={[50, 60]} />} hint="About 50 to 60 characters works best in search results.">
                <input id="seo-title" className="ac-input" value={current.meta_title} onChange={set('meta_title')} />
              </Field>

              <Field id="seo-desc" label="Meta description" optional error={errors.meta_description} counter={<Counter value={current.meta_description} max={LIMITS.meta_description} good={[150, 160]} />} hint="About 150 to 160 characters works best.">
                <textarea id="seo-desc" className="ac-input ac-textarea" rows={4} value={current.meta_description} onChange={set('meta_description')} />
              </Field>

              <Field id="seo-pri" label="Primary keywords" optional error={errors.primary_keywords} counter={<Counter value={current.primary_keywords} max={LIMITS.primary_keywords} />} hint="Separate keywords with commas.">
                <textarea id="seo-pri" className="ac-input ac-textarea" rows={2} value={current.primary_keywords} onChange={set('primary_keywords')} placeholder="overseas jobs, real estate dubai" />
              </Field>

              <Field id="seo-sec" label="Secondary keywords" optional error={errors.secondary_keywords} counter={<Counter value={current.secondary_keywords} max={LIMITS.secondary_keywords} />} hint="Separate keywords with commas.">
                <textarea id="seo-sec" className="ac-input ac-textarea" rows={2} value={current.secondary_keywords} onChange={set('secondary_keywords')} />
              </Field>

              <div className="ac-savebar ac-savebar--inline">
                <button type="submit" className="tb-btn ac-btn-auto" disabled={saving || !isDirty(active)}>{saving ? 'Saving…' : `Save ${label}`}</button>
              </div>
            </form>
          </div>
        )}
      </LoadState>
    </section>
  );
}
