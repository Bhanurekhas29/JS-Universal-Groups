import { useRef, useState } from 'react';
import { Send } from 'lucide-react';
import { useLegal } from '../../context/LegalContext.jsx';
import { useRealEstateFormData } from '../../context/useRealEstateFormData.js';
import { api } from '../../services/api.js';
import Reveal from '../ui/Reveal.jsx';
import { ThankYouArt } from '../ui/Illustrations.jsx';
import './realestate-form.css';

const EMPTY = { name: '', phone: '', property_type: '', locality: '', budget: '', email: '', consent: false, website: '' };

export default function RealEstateForm() {
  const data = useRealEstateFormData();
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [formError, setFormError] = useState('');
  const doneRef = useRef(null);
  const legal = useLegal();
  if (!data || !data.heading) return null;

  const set = (k) => (e) => { setValues((v) => ({ ...v, [k]: e.target.value })); setErrors((er) => ({ ...er, [k]: undefined })); };

  function validate() {
    const e = {};
    if (!values.name.trim()) e.name = 'Please enter your full name.';
    if (!values.phone.trim()) e.phone = 'Please enter your phone or WhatsApp number.';
    else if (!/^\+?\d{10,15}$/.test(values.phone.replace(/[\s().-]/g, ''))) e.phone = 'Enter a valid number with 10 to 15 digits, for example +91 98765 43210.';
    if (!values.property_type) e.property_type = 'Please choose a property type.';
    if (data.consent_enabled && !values.consent) e.consent = 'Please tick the box to continue.';
    if (!values.email.trim()) e.email = 'Please enter your email address.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) e.email = 'Enter a valid email address.';
    return e;
  }

  async function onSubmit(ev) {
    ev.preventDefault();
    if (sending) return;
    setFormError('');
    const e = validate();
    setErrors(e);
    const first = Object.keys(e)[0];
    if (first) { document.getElementById(`ref-${first}`)?.focus(); return; }
    setSending(true);
    try {
      await api.sendRealEstateEnquiry(values);
      setSent(true);
      setValues(EMPTY);
      setTimeout(() => doneRef.current?.focus(), 50);
    } catch (err) {
      if (err.errors) { setErrors(err.errors); document.getElementById(`ref-${Object.keys(err.errors)[0]}`)?.focus(); }
      setFormError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setSending(false);
    }
  }

  const err = (k) => errors[k] && <p className="ref-error" id={`ref-${k}-err`} role="alert">{errors[k]}</p>;
  const aria = (k) => ({ 'aria-invalid': !!errors[k], 'aria-describedby': errors[k] ? `ref-${k}-err` : undefined });

  return (
    <section className="ref" id="re-enquiry" aria-labelledby="ref-title">
      <Reveal className="ref-card">
        {sent ? (
          <div className="ref-done" ref={doneRef} tabIndex={-1} role="status">
            <ThankYouArt className="ref-done-icon" />
            <h2 id="ref-title" className="ref-title">{data.success_title}</h2>
            <p className="ref-sub">{data.success_text}</p>
            <button type="button" className="ref-btn" onClick={() => { setSent(false); setErrors({}); setFormError(''); }}>{data.again_label}</button>
          </div>
        ) : (
          <>
            <h2 id="ref-title" className="ref-title">{data.heading}</h2>
            {data.subtitle && <p className="ref-sub">{data.subtitle}</p>}
            <form className="ref-form" onSubmit={onSubmit} noValidate>
              <div className="ref-field">
                <label htmlFor="ref-name">{data.name_label}</label>
                <input id="ref-name" type="text" autoComplete="name" maxLength={120} placeholder={data.name_hint} value={values.name} onChange={set('name')} {...aria('name')} />
                {err('name')}
              </div>
              <div className="ref-field">
                <label htmlFor="ref-phone">{data.phone_label}</label>
                <input id="ref-phone" type="tel" inputMode="tel" autoComplete="tel" maxLength={30} placeholder={data.phone_hint} value={values.phone} onChange={set('phone')} {...aria('phone')} />
                {err('phone')}
              </div>
              <div className="ref-field">
                <label htmlFor="ref-property_type">{data.type_label}</label>
                <div className="ref-select">
                  <select id="ref-property_type" value={values.property_type} onChange={set('property_type')} {...aria('property_type')}>
                    <option value="">Select…</option>
                    {data.types.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                {err('property_type')}
              </div>
              {data.localities?.length > 0 && (
                <div className="ref-field">
                  <label htmlFor="ref-locality">{data.locality_label || 'Preferred Locality'}</label>
                  <div className="ref-select">
                    <select id="ref-locality" value={values.locality} onChange={set('locality')} {...aria('locality')}>
                      <option value="">{data.locality_hint || 'Select…'}</option>
                      {data.localities.map((t) => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                  {err('locality')}
                </div>
              )}
              {data.budgets?.length > 0 && (
                <div className="ref-field">
                  <label htmlFor="ref-budget">{data.budget_label || 'Budget Range'}</label>
                  <div className="ref-select">
                    <select id="ref-budget" value={values.budget} onChange={set('budget')} {...aria('budget')}>
                      <option value="">{data.budget_hint || 'Select…'}</option>
                      {data.budgets.map((t) => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                  {err('budget')}
                </div>
              )}
              <div className="ref-field">
                <label htmlFor="ref-email">{data.email_label}</label>
                <input id="ref-email" type="email" autoComplete="email" maxLength={150} placeholder={data.email_hint} value={values.email} onChange={set('email')} {...aria('email')} />
                {err('email')}
              </div>
              {data.consent_enabled && data.consent_text && (
                <div className="ref-field ref-consent">
                  <label className="ref-check" htmlFor="ref-consent">
                    <input id="ref-consent" type="checkbox" checked={values.consent} onChange={(e) => { setValues((v) => ({ ...v, consent: e.target.checked })); setErrors((er) => ({ ...er, consent: undefined })); }} {...aria('consent')} />
                    <span>
                      {data.consent_text}{' '}
                      {data.consent_link_label && <button type="button" className="ref-link" onClick={() => legal.open('privacy-policy')}>{data.consent_link_label}</button>}
                    </span>
                  </label>
                  {err('consent')}
                </div>
              )}
              <div className="ref-trap" aria-hidden="true"><label>Website<input type="text" tabIndex={-1} autoComplete="off" value={values.website} onChange={set('website')} /></label></div>
              <div className="ref-actions">
                <button type="submit" className="ref-btn" disabled={sending}>
                  <span>{sending ? 'Sending…' : data.btn_label}</span><Send size={18} aria-hidden="true" className="ref-send" />
                </button>
                {formError && <p className="ref-error ref-error--form" role="alert">{formError}</p>}
              </div>
            </form>
          </>
        )}
      </Reveal>
    </section>
  );
}
