import { useEffect, useRef, useState } from 'react';
import { X, ArrowDown, ChevronDown, Eye, Flag, Phone, Mail, MapPin, Copy, Check } from 'lucide-react';
import { mediaUrl } from '../../config/brand.js';
import Reveal from '../ui/Reveal.jsx';
import './charity-popup.css';

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function CopyButton({ value, label }) {
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (!done) return undefined;
    const t = setTimeout(() => setDone(false), 1800);
    return () => clearTimeout(t);
  }, [done]);
  const copy = () => { navigator.clipboard?.writeText(value).then(() => setDone(true)).catch(() => {}); };
  return (
    <button type="button" className={`chp-copy${done ? ' is-done' : ''}`} onClick={copy} aria-label={done ? `${label} copied` : `Copy ${label}`}>
      {done ? <Check size={18} aria-hidden="true" /> : <Copy size={18} aria-hidden="true" />}
      <span className="chp-copied" role="status">{done ? 'Copied' : ''}</span>
    </button>
  );
}

const Detail = ({ label, value, copy, wide }) => (value ? (
  <div className={`chp-detail${wide ? ' chp-detail--wide' : ''}${copy ? ' chp-detail--code' : ''}`}>
    <dt>{label}</dt>
    <dd><span>{value}</span>{copy && <CopyButton value={copy} label={label} />}</dd>
  </div>
) : null);

function Initiatives({ d }) {
  const [all, setAll] = useState(false);
  const first = d.initial_count || 4;
  const list = all ? d.cards : d.cards.slice(0, first);
  return (
    <section className="chp-sec chp-sec--tint">
      <Reveal><h3 className="chp-h">{d.heading}</h3>{d.subheading && <p className="chp-p">{d.subheading}</p>}</Reveal>
      <ul className="chp-cards">
        {list.map((c, i) => (
          <Reveal as="li" key={`${i}-${c.title}`} className="chp-cardwrap" delay={(i % 2) * 110}>
            <article className="chp-card">
              {c.image && <div className="chp-card-img"><img src={mediaUrl(c.image)} alt={c.image_alt || ''} loading="lazy" /></div>}
              <div className="chp-card-body">
                <h4>{c.title}</h4>
                {c.description && <p>{c.description}</p>}
              </div>
            </article>
          </Reveal>
        ))}
      </ul>
      {d.cards.length > first && (
        <div className="chp-more">
          <button type="button" className="chp-morebtn" aria-expanded={all} onClick={() => setAll((v) => !v)}>
            {all ? d.less_label : d.more_label}<ChevronDown size={18} aria-hidden="true" className={all ? 'is-up' : ''} />
          </button>
        </div>
      )}
    </section>
  );
}

export default function CharityPopup({ data, onClose }) {
  const { banner, about, initiatives, donation, contact } = data;
  const box = useRef(null);
  const scroller = useRef(null);
  const giveRef = useRef(null);
  const closeBtn = useRef(null);

  useEffect(() => {
    const prevFocus = document.activeElement;
    const html = document.documentElement;
    const prevOverflow = html.style.overflow;
    const prevPad = html.style.paddingRight;
    const y = window.scrollY;
    const bar = window.innerWidth - html.clientWidth; // keep the scrollbar's space so the page does not shift
    html.style.overflow = 'hidden';
    if (bar > 0) html.style.paddingRight = `${bar}px`;
    closeBtn.current?.focus({ preventScroll: true });
    const key = (e) => {
      if (e.key === 'Escape') { onClose(); return; }
      if (e.key === 'Tab' && box.current) {
        const f = [...box.current.querySelectorAll('button, [href], [tabindex]:not([tabindex="-1"])')];
        if (!f.length) return;
        const firstEl = f[0]; const lastEl = f[f.length - 1];
        if (e.shiftKey && document.activeElement === firstEl) { e.preventDefault(); lastEl.focus(); }
        else if (!e.shiftKey && document.activeElement === lastEl) { e.preventDefault(); firstEl.focus(); }
      }
    };
    document.addEventListener('keydown', key);
    return () => {
      document.removeEventListener('keydown', key);
      html.style.overflow = prevOverflow;
      html.style.paddingRight = prevPad;
      window.scrollTo({ top: y, left: 0, behavior: 'instant' });
      prevFocus?.focus?.({ preventScroll: true });
    };
  }, [onClose]);

  // scrolls inside the popup only
  const goGive = () => {
    const s = scroller.current; const t = giveRef.current;
    if (s && t) s.scrollTo({ top: s.scrollTop + t.getBoundingClientRect().top - s.getBoundingClientRect().top, behavior: reduced() ? 'auto' : 'smooth' });
  };

  const hasBank = donation && [donation.account_holder, donation.bank_name, donation.account_number, donation.ifsc, donation.upi_id].some(Boolean);

  return (
    <div className="chp-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="chp-box" ref={box} role="dialog" aria-modal="true" aria-label={banner?.heading || 'Charitable Trust'}>
        <button type="button" className="chp-x" ref={closeBtn} onClick={onClose} aria-label="Close"><X size={22} aria-hidden="true" /></button>
        <div className="chp-scroll" ref={scroller} tabIndex={0}>
          {banner && (
            <header className={`chp-hero${banner.image ? ' chp-hero--photo' : ''}`}>
              {banner.image && <img className="chp-hero-img" src={mediaUrl(banner.image)} alt={banner.image_alt || ''} />}
              <div className="chp-hero-text">
                <h2>{banner.heading}</h2>
                {banner.text && <p>{banner.text}</p>}
                {banner.button_label && donation && (
                  <button type="button" className="chp-cta" onClick={goGive}>{banner.button_label}<ArrowDown size={18} aria-hidden="true" /></button>
                )}
              </div>
            </header>
          )}

          {about && (
            <section className="chp-sec">
              <Reveal><h3 className="chp-h">{about.heading}</h3>{about.paragraph && <p className="chp-p">{about.paragraph}</p>}</Reveal>
              <div className="chp-two">
                {[[Eye, about.vision_title, about.vision_text, 'left'], [Flag, about.mission_title, about.mission_text, 'right']].map(([Icon, title, text, side]) => ((title || text) ? (
                  <Reveal key={side} variant={side}>
                    <div className="chp-vm">
                      {title && <h4><Icon size={20} aria-hidden="true" />{title}</h4>}
                      {text && <p>{text}</p>}
                    </div>
                  </Reveal>
                ) : null))}
              </div>
            </section>
          )}

          {initiatives && <Initiatives d={initiatives} />}

          {donation && (
            <section className="chp-sec" ref={giveRef}>
              <Reveal><h3 className="chp-h">{donation.heading}</h3>{donation.paragraph && <p className="chp-p">{donation.paragraph}</p>}</Reveal>
              <div className={`chp-give${hasBank && donation.qr_image ? ' chp-give--both' : ''}`}>
                {hasBank && (
                  <Reveal variant="left">
                    <dl className="chp-bank">
                      <Detail label="Bank Account Holder Name" value={donation.account_holder} wide />
                      <Detail label="Bank Name" value={donation.bank_name} />
                      <Detail label="IFSC Code" value={donation.ifsc} copy={donation.ifsc} />
                      <Detail label="Account Number" value={donation.account_number} copy={donation.account_number.replace(/ /g, '')} />
                      <Detail label="UPI ID" value={donation.upi_id} copy={donation.upi_id} />
                    </dl>
                  </Reveal>
                )}
                {donation.qr_image && (
                  <Reveal variant="right">
                    <figure className="chp-qr">
                      <img src={mediaUrl(donation.qr_image)} alt="UPI QR code for donations" />
                      <figcaption>
                        {donation.qr_title && <strong>{donation.qr_title}</strong>}
                        {donation.qr_text && <span>{donation.qr_text}</span>}
                      </figcaption>
                    </figure>
                  </Reveal>
                )}
              </div>
            </section>
          )}

          {contact && (
            <footer className="chp-contact">
              <Reveal>
                <h3 className="chp-h">{contact.heading}</h3>
                <ul>
                  {contact.phone && <li><Phone size={20} aria-hidden="true" /><div><span>Phone Number</span><a href={`tel:${contact.phone.replace(/[^\d+]/g, '')}`}>{contact.phone}</a></div></li>}
                  {contact.email && <li><Mail size={20} aria-hidden="true" /><div><span>Email Address</span><a href={`mailto:${contact.email}`}>{contact.email}</a></div></li>}
                  {contact.address && <li><MapPin size={20} aria-hidden="true" /><div><span>Address</span><p>{contact.address}</p></div></li>}
                </ul>
              </Reveal>
            </footer>
          )}
        </div>
      </div>
    </div>
  );
}
