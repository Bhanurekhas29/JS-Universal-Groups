import { useCallback, useEffect, useRef, useState } from 'react';
import { ImagePlus, Trash2 } from 'lucide-react';
import { api } from '../../../services/api.js';
import { mediaUrl } from '../../../config/brand.js';
import { PageHeader, LoadState, Field } from '../../components/ui/Field.jsx';
import { useToast } from '../../ToastContext.jsx';
import { useBrand } from '../../../context/BrandContext.jsx';

const MAX_BYTES = 2 * 1024 * 1024;
const TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

const LOGOS = [
  { key: 'header_logo', label: 'Header logo', hint: 'Shown at the top of every page of the website.', dark: false },
  { key: 'footer_logo', label: 'Footer logo', hint: 'Shown in the footer. Previewed on a dark background.', dark: true },
  { key: 'favicon', label: 'Favicon', hint: 'Small square icon in the browser tab. Use a square image.', square: true },
  { key: 'admin_logo', label: 'Admin / loading logo', hint: 'Shown in the admin panel and on the website loading screen.', dark: false },
];

function LogoBlock({ cfg, savedPath, file, removed, error, onPick, onRemove }) {
  const inputRef = useRef(null);
  const [preview, setPreview] = useState('');

  useEffect(() => {
    if (!file) { setPreview(''); return undefined; }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const src = preview || (!removed && savedPath ? mediaUrl(savedPath) : '');
  const id = `logo-${cfg.key}`;

  return (
    <div className={`ac-logo${error ? ' has-error' : ''}`}>
      <div className="ac-logo-head">
        <label htmlFor={id}>{cfg.label}</label>
        <p className="ac-hint">{cfg.hint}</p>
      </div>
      <div className={`ac-logo-prev${cfg.dark ? ' is-dark' : ''}${cfg.square ? ' is-square' : ''}`}>
        {src ? <img src={src} alt={`${cfg.label} preview`} /> : <span>No image</span>}
      </div>
      <input
        ref={inputRef}
        id={id}
        type="file"
        className="ac-file"
        accept=".jpg,.jpeg,.png,.webp,.gif,image/jpeg,image/png,image/webp,image/gif"
        onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) onPick(f); }}
      />
      <div className="ac-logo-actions">
        <button type="button" className="tb-btn tb-btn--ghost ac-btn-auto" onClick={() => inputRef.current?.click()}>
          <ImagePlus size={16} /> {src ? 'Change' : 'Upload'}
        </button>
        {src && (
          <button type="button" className="tb-btn tb-btn--ghost ac-btn-auto ac-danger-text" onClick={onRemove}>
            <Trash2 size={16} /> Remove
          </button>
        )}
      </div>
      {error && <p className="ac-error" role="alert">{error}</p>}
    </div>
  );
}

export default function BrandCredit() {
  const toast = useToast();
  const { refresh } = useBrand();
  const [saved, setSaved] = useState(null);
  const [form, setForm] = useState(null);
  const [files, setFiles] = useState({});
  const [removed, setRemoved] = useState({});
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    setLoadError('');
    api.brand()
      .then((d) => {
        setSaved(d.brand);
        setForm({
          website_name: d.brand.website_name, slogan: d.brand.slogan, credit_enabled: d.brand.credit_enabled,
          credit_company: d.brand.credit_company, credit_link: d.brand.credit_link,
        });
        setFiles({});
        setRemoved({});
        setErrors({});
      })
      .catch((e) => setLoadError(e.message))
      .finally(() => setLoading(false));
  }, []);
  useEffect(load, [load]);

  const set = (k) => (e) => {
    const v = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm((f) => ({ ...f, [k]: v }));
    setErrors((er) => (er[k] ? { ...er, [k]: undefined } : er));
  };

  function pick(key, label, file) {
    let err = '';
    if (!TYPES.includes(file.type)) err = `${label} must be a JPG, PNG, WEBP or GIF image.`;
    else if (file.size > MAX_BYTES) err = `${label} must be 2 MB or smaller.`;
    setErrors((er) => ({ ...er, [key]: err || undefined }));
    if (err) return;
    setFiles((f) => ({ ...f, [key]: file }));
    setRemoved((r) => ({ ...r, [key]: false }));
  }

  function remove(key) {
    setFiles((f) => { const n = { ...f }; delete n[key]; return n; });
    setRemoved((r) => ({ ...r, [key]: true }));
    setErrors((er) => ({ ...er, [key]: undefined }));
  }

  function validate() {
    const e = {};
    if (!form.website_name.trim()) e.website_name = 'Website name is required.';
    if (form.credit_enabled) {
      if (!form.credit_company.trim()) e.credit_company = 'Company name is required.';
      if (!form.credit_link.trim()) e.credit_link = 'Company link is required.';
      else if (!/^https?:\/\/\S+\.\S+/i.test(form.credit_link.trim())) e.credit_link = 'Enter a valid link starting with http:// or https://';
    }
    return e;
  }

  async function onSubmit(ev) {
    ev.preventDefault();
    const e = { ...validate() };
    Object.keys(errors).forEach((k) => { if (errors[k] && LOGOS.some((l) => l.key === k) && !files[k]) delete e[k]; });
    setErrors(e);
    if (Object.keys(e).length) {
      document.getElementById(`br-${Object.keys(e)[0]}`)?.focus();
      return;
    }
    const fd = new FormData();
    fd.append('website_name', form.website_name.trim());
    fd.append('slogan', form.slogan.trim());
    fd.append('credit_enabled', form.credit_enabled ? '1' : '0');
    fd.append('credit_company', form.credit_company.trim());
    fd.append('credit_link', form.credit_link.trim());
    LOGOS.forEach(({ key }) => {
      if (files[key]) fd.append(key, files[key]);
      else if (removed[key]) fd.append(`remove_${key}`, '1');
    });
    setSaving(true);
    try {
      const d = await api.saveBrand(fd);
      toast.success(d.message);
      setSaved(d.brand);
      setFiles({});
      setRemoved({});
      setErrors({});
      refresh(); // sidebar, login and tab title pick up the new name and logos
    } catch (err) {
      if (err.errors) setErrors(err.errors);
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="ac-page">
      <PageHeader title="Brand & Credit" description="The website name, slogan, logos and the developer credit line shown in the footer." />
      <LoadState loading={loading} error={loadError} onRetry={load}>
        {form && (
          <form onSubmit={onSubmit} noValidate>
            <div className="ac-card ac-stack">
              <h3 className="ac-card-title">Website details</h3>
              <div className="ac-grid">
                <Field id="br-website_name" label="Website name" required error={errors.website_name}>
                  <input id="br-website_name" className="ac-input" maxLength={120} value={form.website_name} onChange={set('website_name')} aria-invalid={!!errors.website_name} />
                </Field>
                <Field id="br-slogan" label="Slogan" optional error={errors.slogan}>
                  <input id="br-slogan" className="ac-input" maxLength={200} value={form.slogan} onChange={set('slogan')} />
                </Field>
              </div>
            </div>

            <div className="ac-card ac-stack">
              <h3 className="ac-card-title">Logos</h3>
              <p className="ac-hint">JPG, PNG, WEBP or GIF, up to 2 MB each. Images are saved on the server; only their location is stored.</p>
              <div className="ac-logos">
                {LOGOS.map((cfg) => (
                  <LogoBlock
                    key={cfg.key}
                    cfg={cfg}
                    savedPath={saved?.[cfg.key]}
                    file={files[cfg.key]}
                    removed={removed[cfg.key]}
                    error={errors[cfg.key]}
                    onPick={(f) => pick(cfg.key, cfg.label, f)}
                    onRemove={() => remove(cfg.key)}
                  />
                ))}
              </div>
            </div>

            <div className="ac-card ac-stack">
              <h3 className="ac-card-title">Credit line</h3>
              <label className="ac-switch">
                <input type="checkbox" checked={form.credit_enabled} onChange={set('credit_enabled')} />
                <span>Show “Designed &amp; Developed by …” in the website footer</span>
              </label>
              <div className="ac-grid">
                <Field id="br-credit_company" label="Company name" required={form.credit_enabled} error={errors.credit_company}>
                  <input id="br-credit_company" className="ac-input" maxLength={120} value={form.credit_company} onChange={set('credit_company')} />
                </Field>
                <Field id="br-credit_link" label="Company link" required={form.credit_enabled} error={errors.credit_link} hint="Starts with https://">
                  <input id="br-credit_link" type="url" className="ac-input" maxLength={255} value={form.credit_link} onChange={set('credit_link')} />
                </Field>
              </div>
              <p className={`ac-credit-preview${form.credit_enabled ? '' : ' is-off'}`}>
                Designed &amp; Developed by <strong>{form.credit_company || 'Company name'}</strong>
                {!form.credit_enabled && <em> (hidden on the website)</em>}
              </p>
            </div>

            <div className="ac-savebar">
              <button type="submit" className="tb-btn ac-btn-auto" disabled={saving}>{saving ? 'Saving…' : 'Save changes'}</button>
            </div>
          </form>
        )}
      </LoadState>
    </section>
  );
}
