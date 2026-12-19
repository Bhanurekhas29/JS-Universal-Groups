import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowUp, ArrowDown, Trash2, Plus, ImagePlus } from 'lucide-react';
import { api } from '../../../services/api.js';
import { mediaUrl } from '../../../config/brand.js';
import { LoadState, Field } from '../../components/ui/Field.jsx';
import { useAuth } from '../../AuthContext.jsx';
import { canDo } from '../../permissions.js';
import { useToast } from '../../ToastContext.jsx';

const CUSTOM = '__custom';
const TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const MAX_BYTES = 2 * 1024 * 1024;
const URL_RE = /^(https?:\/\/\S+|\/[A-Za-z0-9/_\-.?=&#%]*)$/i;
const TEXTS = { pill_text: 80, side_text: 120, headline: 200, paragraph: 500 };
let uid = 0;

const toSlide = (s) => ({ key: `s${uid++}`, id: s.id, image: s.image, file: null, alt: s.alt, number: s.number, title: s.title, text: s.text });
const plain = (slides) => slides.map(({ id, image, alt, number, title, text, file }) => ({ id, image, alt, number, title, text, file: file ? file.name + file.size : '' }));

function SlideImage({ slide, error, ro, onPick }) {
  const [preview, setPreview] = useState('');
  const input = useRef(null);
  useEffect(() => {
    if (!slide.file) { setPreview(''); return undefined; }
    const url = URL.createObjectURL(slide.file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [slide.file]);
  const src = preview || (slide.image ? mediaUrl(slide.image) : '');
  return (
    <div className="hm-img">
      <div className="hm-img-prev">{src ? <img src={src} alt="Slide preview" /> : <span>No image</span>}</div>
      <input ref={input} type="file" className="ac-file" accept="image/jpeg,image/png,image/webp,image/gif" disabled={ro} aria-label="Slide image"
        onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) onPick(f); }} />
      <button type="button" className="tb-btn tb-btn--ghost ac-btn-auto hm-pick" disabled={ro} onClick={() => input.current?.click()}><ImagePlus size={18} aria-hidden="true" />{src ? 'Replace image' : 'Choose image'}</button>
      {error && <p className="ac-error" role="alert">{error}</p>}
    </div>
  );
}

export default function HeroTab() {
  const { admin } = useAuth();
  const toast = useToast();
  const ro = !canDo(admin, 'home', 'edit');
  const [form, setForm] = useState(null);
  const [slides, setSlides] = useState([]);
  const [pages, setPages] = useState([]);
  const [max, setMax] = useState(6);
  const [snapshot, setSnapshot] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);

  const apply = (d) => {
    const sl = d.slides.map(toSlide);
    setForm(d.hero);
    setSlides(sl);
    setSnapshot(JSON.stringify([d.hero, plain(sl)]));
    setErrors({});
  };
  const load = useCallback(() => {
    setLoading(true);
    setLoadError('');
    api.hero().then((d) => { apply(d); setPages(d.pages); setMax(d.max_slides); }).catch((e) => setLoadError(e.message)).finally(() => setLoading(false));
  }, []);
  useEffect(load, [load]);

  const dirty = form && JSON.stringify([form, plain(slides)]) !== snapshot;
  const clearErr = (...keys) => setErrors((er) => { const n = { ...er }; keys.forEach((k) => delete n[k]); return n; });
  const setText = (k) => (e) => { setForm((f) => ({ ...f, [k]: e.target.value })); clearErr(k); };
  const setBtn = (b, patch, errKey) => { setForm((f) => ({ ...f, [b]: { ...f[b], ...patch } })); clearErr(`${b}_label`, `${b}_target`, errKey); };
  const patchSlide = (i, patch) => { setSlides((l) => l.map((s, n) => (n === i ? { ...s, ...patch } : s))); clearErr(`slide_${i}_image`, `slide_${i}_alt`, `slide_${i}_number`, `slide_${i}_title`, `slide_${i}_text`); };
  const resetSlideErrors = () => setErrors((er) => Object.fromEntries(Object.entries(er).filter(([k]) => !k.startsWith('slide_'))));
  const moveSlide = (i, dir) => { setSlides((l) => { const n = [...l]; const j = i + dir; if (j < 0 || j >= n.length) return l; [n[i], n[j]] = [n[j], n[i]]; return n; }); resetSlideErrors(); };
  const removeSlide = (i) => { setSlides((l) => l.filter((_, n) => n !== i)); resetSlideErrors(); };
  const addSlide = () => { setSlides((l) => [...l, toSlide({ id: null, image: null, alt: '', number: '', title: '', text: '' })]); resetSlideErrors(); };

  function pickImage(i, file) {
    let err = '';
    if (!TYPES.includes(file.type)) err = 'Slide image must be a JPG, PNG, WEBP or GIF image.';
    else if (file.size > MAX_BYTES) err = 'Slide image must be 2 MB or smaller.';
    if (err) { setErrors((er) => ({ ...er, [`slide_${i}_image`]: err })); return; }
    patchSlide(i, { file });
  }

  function validate() {
    const e = {};
    if (!form.headline.trim()) e.headline = 'Headline is required.';
    Object.entries(TEXTS).forEach(([k, m]) => { if (form[k].length > m) e[k] = `Must be ${m} characters or fewer.`; });
    ['btn1', 'btn2'].forEach((b) => {
      const v = form[b];
      if (v.enabled) {
        if (!v.label.trim()) e[`${b}_label`] = 'Button label is required while the button is on.';
        if (v.target_type === 'custom' && !URL_RE.test(v.url.trim())) e[`${b}_target`] = 'Enter a full web address starting with https:// (or a path like /about).';
      }
    });
    slides.forEach((s, i) => { if (!s.image && !s.file) e[`slide_${i}_image`] = 'Choose an image for this slide.'; });
    return e;
  }

  async function onSubmit(ev) {
    ev.preventDefault();
    if (ro) return;
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) {
      const first = Object.keys(e)[0];
      setTimeout(() => document.getElementById(`hr-${first}`)?.focus(), 0);
      toast.error('Please fix the highlighted fields.');
      return;
    }
    const fd = new FormData();
    Object.keys(TEXTS).forEach((k) => fd.append(k, form[k]));
    ['btn1', 'btn2'].forEach((b) => {
      const v = form[b];
      fd.append(`${b}_enabled`, v.enabled ? '1' : '0');
      fd.append(`${b}_label`, v.label);
      fd.append(`${b}_type`, v.target_type);
      fd.append(`${b}_page_key`, v.page_key);
      fd.append(`${b}_url`, v.url);
    });
    fd.append('slides', JSON.stringify(slides.map((s) => ({ id: s.id, alt: s.alt, number: s.number, title: s.title, text: s.text }))));
    slides.forEach((s, i) => { if (s.file) fd.append(`slide_image_${i}`, s.file); });
    setSaving(true);
    try {
      const d = await api.saveHero(fd);
      toast.success(d.message);
      apply(d);
    } catch (err) {
      if (err.errors) setErrors(err.errors);
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  const buttonCard = (b, title) => {
    const v = form[b];
    return (
      <div className="hm-btn">
        <h4 className="ft-sub">{title}</h4>
        <label className="ac-switch">
          <input type="checkbox" checked={v.enabled} disabled={ro} onChange={(e) => setBtn(b, { enabled: e.target.checked })} />
          <span>Show this button</span>
        </label>
        <div className="ac-grid">
          <Field id={`hr-${b}_label`} label="Button label" required={v.enabled} error={errors[`${b}_label`]}>
            <input id={`hr-${b}_label`} className="ac-input" maxLength={40} disabled={ro} value={v.label} onChange={(e) => setBtn(b, { label: e.target.value })} />
          </Field>
          <Field id={`hr-${b}_target`} label="Opens" error={errors[`${b}_target`]}>
            <select id={`hr-${b}_target`} className="ac-input ac-select" disabled={ro} value={v.target_type === 'custom' ? CUSTOM : v.page_key}
              onChange={(e) => (e.target.value === CUSTOM ? setBtn(b, { target_type: 'custom' }) : setBtn(b, { target_type: 'page', page_key: e.target.value }))}>
              {pages.map((p) => <option key={p.key} value={p.key}>{p.label}</option>)}
              <option value={CUSTOM}>Custom link…</option>
            </select>
            {v.target_type === 'custom' && (
              <input className="ac-input ft-url" aria-label="Custom link address" placeholder="https://example.com" autoCapitalize="none" maxLength={300} disabled={ro} value={v.url} onChange={(e) => setBtn(b, { url: e.target.value })} />
            )}
          </Field>
        </div>
      </div>
    );
  };

  return (
    <LoadState loading={loading} error={loadError} onRetry={load}>
      {form && (
        <form onSubmit={onSubmit} noValidate>
          <div className="ac-card ac-stack">
            <h3 className="ac-card-title">Hero text</h3>
            <div className="ac-grid">
              <Field id="hr-pill_text" label="Gold pill text" optional error={errors.pill_text}>
                <input id="hr-pill_text" className="ac-input" maxLength={80} disabled={ro} value={form.pill_text} onChange={setText('pill_text')} />
              </Field>
              <Field id="hr-side_text" label="Small line beside the pill" optional error={errors.side_text}>
                <input id="hr-side_text" className="ac-input" maxLength={120} disabled={ro} value={form.side_text} onChange={setText('side_text')} />
              </Field>
            </div>
            <Field id="hr-headline" label="Headline" required error={errors.headline} hint="The main heading of the Home page.">
              <textarea id="hr-headline" className="ac-input ac-textarea" rows={2} maxLength={200} disabled={ro} value={form.headline} onChange={setText('headline')} />
            </Field>
            <Field id="hr-paragraph" label="Paragraph" optional error={errors.paragraph}>
              <textarea id="hr-paragraph" className="ac-input ac-textarea" rows={4} maxLength={500} disabled={ro} value={form.paragraph} onChange={setText('paragraph')} />
            </Field>
          </div>

          <div className="ac-card ac-stack">
            <h3 className="ac-card-title">Buttons</h3>
            {buttonCard('btn1', 'First button (gold)')}
            {buttonCard('btn2', 'Second button (outlined)')}
          </div>

          <div className="ac-card ac-stack">
            <h3 className="ac-card-title">Image card slides</h3>
            <p className="ac-hint">With one slide the image stays still. With more, they fade into each other. Best image: landscape, about 1600 × 1000 pixels, JPG, PNG or WEBP up to 2 MB.</p>
            <ul className="hd-links hm-slides">
              {slides.map((s, i) => (
                <li key={s.key} className="hm-slide">
                  <SlideImage slide={s} error={errors[`slide_${i}_image`]} ro={ro} onPick={(f) => pickImage(i, f)} />
                  <div className="hm-slide-fields">
                    <Field id={`hr-slide_${i}_alt`} label="Picture description" optional error={errors[`slide_${i}_alt`]} hint="Read aloud by screen readers.">
                      <input id={`hr-slide_${i}_alt`} className="ac-input" maxLength={150} disabled={ro} value={s.alt} onChange={(e) => patchSlide(i, { alt: e.target.value })} />
                    </Field>
                    <div className="hm-three">
                      <Field id={`hr-slide_${i}_number`} label="Number" optional error={errors[`slide_${i}_number`]}>
                        <input id={`hr-slide_${i}_number`} className="ac-input" maxLength={20} placeholder="8+" disabled={ro} value={s.number} onChange={(e) => patchSlide(i, { number: e.target.value })} />
                      </Field>
                      <Field id={`hr-slide_${i}_title`} label="Title" optional error={errors[`slide_${i}_title`]}>
                        <input id={`hr-slide_${i}_title`} className="ac-input" maxLength={80} disabled={ro} value={s.title} onChange={(e) => patchSlide(i, { title: e.target.value })} />
                      </Field>
                    </div>
                    <Field id={`hr-slide_${i}_text`} label="Small text" optional error={errors[`slide_${i}_text`]}>
                      <input id={`hr-slide_${i}_text`} className="ac-input" maxLength={150} disabled={ro} value={s.text} onChange={(e) => patchSlide(i, { text: e.target.value })} />
                    </Field>
                    <div className="hd-move hm-slide-actions">
                      <button type="button" className="ac-iconbtn" aria-label="Move slide up" disabled={ro || i === 0} onClick={() => moveSlide(i, -1)}><ArrowUp size={18} /></button>
                      <button type="button" className="ac-iconbtn" aria-label="Move slide down" disabled={ro || i === slides.length - 1} onClick={() => moveSlide(i, 1)}><ArrowDown size={18} /></button>
                      <button type="button" className="ac-iconbtn ac-iconbtn--danger" aria-label="Remove slide" disabled={ro} onClick={() => removeSlide(i)}><Trash2 size={18} /></button>
                    </div>
                  </div>
                </li>
              ))}
              {slides.length === 0 && <li className="ac-hint">No slides. The image card is hidden on the website.</li>}
            </ul>
            {slides.length < max ? (
              <button type="button" className="ft-add" disabled={ro} onClick={addSlide}><Plus size={18} aria-hidden="true" />Add slide</button>
            ) : <p className="ac-hint">You can add up to {max} slides.</p>}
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
