import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { MessageSquare, Phone, Mail, Send } from 'lucide-react';
import { useContactInquiryData } from '../../context/useContactInquiryData.js';
import { mediaUrl } from '../../config/brand.js';
import { api } from '../../services/api.js';
import Reveal from '../ui/Reveal.jsx';
import { ThankYouArt } from '../ui/Illustrations.jsx';
import './contact-inquiry.css';

const ICONS = { phone: Phone, chat: MessageSquare, mail: Mail };
const EMPTY = { name: '', phone: '', email: '', division: '', message: '', website: '' };

export default function ContactInquiry() {
  const data = useContactInquiryData();
  const [params] = useSearchParams();
  const job = params.get('job');
  const wantDivision = params.get('division');
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [formError, setFormError] = useState('');
  const doneRef = useRef(null);

  // Opened from a job card: pre-fill the message with that job category (only while the message is still empty).
  useEffect(() => {
    if (job) setValues((v) => (v.message ? v : { ...v, message: `I am interested in: ${job.slice(0, 100)}` }));
  }, [job]);

  // Opened with ?division=Name (for example from a Charitable Trust button): preselect that enquiry type if it exists and nothing is chosen yet.
  useEffect(() => {
    if (!wantDivision || !data?.divisions) return;
    const match = data.divisions.find((d) => d.toLowerCase() === wantDivision.toLowerCase());
    if (match) setValues((v) => (v.division ? v : { ...v, division: match }));
  }, [wantDivision, data]);

  if (!data || !data.form) return null;
  const f = data.form;

  const set = (k) => (e) => { setValues((v) => ({ ...v, [k]: e.target.value })); setErrors((er) => ({ ...er, [k]: undefined })); };

  function validate() {
    const e = {};
    if (!values.name.trim()) e.name = 'Please enter your full name.';
    if (!values.phone.trim()) e.phone = 'Please enter your phone or WhatsApp number.';
    else if (!/^\+?\d{10,15}$/.test(values.phone.replace(/[\s().-]/g, ''))) e.phone = 'Enter a valid number with 10 to 15 digits, for example +971 50 123 4567.';
    if (!values.email.trim()) e.email = 'Please enter your email address.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) e.email = 'Enter a valid email address.';
    if (!values.division) e.division = 'Please select a division.';
    if (values.message.length > 1000) e.message = 'Message must be 1000 characters or fewer.';
    return e;
  }

  async function onSubmit(ev) {
    ev.preventDefault();
    if (sending) return;
    setFormError('');
    const e = validate();
    setErrors(e);
    const first = Object.keys(e)[0];
    if (first) { document.getElementById(`ci-${first}`)?.focus(); return; }
    setSending(true);
    try {
      await api.sendContactEnquiry(values);
      setSent(true);
      setValues(EMPTY);
      setTimeout(() => doneRef.current?.focus(), 50);
    } catch (err) {
      if (err.errors) { setErrors(err.errors); document.getElementById(`ci-${Object.keys(err.errors)[0]}`)?.focus(); }
      setFormError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setSending(false);
    }
  }

  const err = (k) => errors[k] && <p className="ci-error" id={`ci-${k}-err`} role="alert">{errors[k]}</p>;
  const aria = (k) => ({ 'aria-invalid': !!errors[k], 'aria-describedby': errors[k] ? `ci-${k}-err` : undefined });

  const desk = (d, i) => {
    const Icon = ICONS[d.icon] || Phone;
    return (
      <Reveal as="li" key={i} delay={i * 100} className="ci-card">
        <div className="ci-card-top">
          <h2 className="ci-card-title">{d.title}</h2>
          <Icon size={20} aria-hidden="true" className="ci-card-icon" />
        </div>
        {d.number && <p className="ci-number">{d.number}</p>}
        {d.text && <p className="ci-text">{d.text}</p>}
        {d.btn && d.href && <a className="ci-wa" href={d.href} target="_blank" rel="noopener noreferrer"><MessageSquare size={16} aria-hidden="true" />{d.btn}</a>}
      </Reveal>
    );
  };

  return (
    <section className="ci" style={data.bg_image ? { backgroundImage: `url("${mediaUrl(data.bg_image)}")` } : undefined} aria-labelledby="ci-title">
      <div className="ci-wrap">
        <ul className="ci-side">
          {desk(data.dubai, 0)}
          {desk(data.india, 1)}
          {data.email.address && (
            <Reveal as="li" delay={200} className="ci-card">
              <p className="ci-mail-label">{data.email.label}</p>
              <a className="ci-mail" href={`mailto:${data.email.address}`}>{data.email.address}</a>
            </Reveal>
          )}
        </ul>

        <Reveal className="ci-form-card" delay={120}>
          {sent ? (
            <div className="ci-done" ref={doneRef} tabIndex={-1} role="status">
              <ThankYouArt className="ci-done-icon" />
              <h2 id="ci-title" className="ci-title">{f.success_title}</h2>
              {f.success_text && <p className="ci-sub">{f.success_text}</p>}
              <button type="button" className="ci-btn" onClick={() => { setSent(false); setErrors({}); setFormError(''); }}>{f.again_label}</button>
            </div>
          ) : (
            <>
              <h2 id="ci-title" className="ci-title">{f.heading}</h2>
              {f.subtitle && <p className="ci-sub">{f.subtitle}</p>}
              <form className="ci-form" onSubmit={onSubmit} noValidate>
                <div className="ci-field">
                  <label htmlFor="ci-name">{f.name_label}</label>
                  <input id="ci-name" type="text" autoComplete="name" maxLength={120} placeholder={f.name_hint} value={values.name} onChange={set('name')} {...aria('name')} />
                  {err('name')}
                </div>
                <div className="ci-field">
                  <label htmlFor="ci-phone">{f.phone_label}</label>
                  <input id="ci-phone" type="tel" inputMode="tel" autoComplete="tel" maxLength={30} placeholder={f.phone_hint} value={values.phone} onChange={set('phone')} {...aria('phone')} />
                  {err('phone')}
                </div>
                <div className="ci-field">
                  <label htmlFor="ci-email">{f.email_field_label}</label>
                  <input id="ci-email" type="email" autoComplete="email" maxLength={150} placeholder={f.email_hint} value={values.email} onChange={set('email')} {...aria('email')} />
                  {err('email')}
                </div>
                <div className="ci-field">
                  <label htmlFor="ci-division">{f.division_label}</label>
                  <div className="ci-select">
                    <select id="ci-division" value={values.division} onChange={set('division')} {...aria('division')}>
                      <option value="">Select…</option>
                      {data.divisions.map((d) => <option key={d} value={d}>{d}</option>)}
                    </select>
                  </div>
                  {err('division')}
                </div>
                <div className="ci-field ci-field--wide">
                  <label htmlFor="ci-message">{f.message_label}</label>
                  <textarea id="ci-message" rows={5} maxLength={1000} placeholder={f.message_hint} value={values.message} onChange={set('message')} {...aria('message')} />
                  {err('message')}
                </div>
                <div className="ci-trap" aria-hidden="true"><label>Website<input type="text" tabIndex={-1} autoComplete="off" value={values.website} onChange={set('website')} /></label></div>
                <div className="ci-actions">
                  <button type="submit" className="ci-btn" disabled={sending}>
                    <span>{sending ? 'Sending…' : f.btn_label}</span><Send size={18} aria-hidden="true" className="ci-send" />
                  </button>
                  {formError && <p className="ci-error" role="alert">{formError}</p>}
                </div>
              </form>
            </>
          )}
        </Reveal>
      </div>
    </section>
  );
}
