import { Fragment } from 'react';
import { Link } from 'react-router-dom';
import { Phone, Mail, Clock, MessageSquareText } from 'lucide-react';
import { useLegal, LEGAL_PATHS } from '../../context/LegalContext.jsx';
import { useBrand } from '../../context/BrandContext.jsx';
import { useFooterData } from '../../context/FooterContext.jsx';
import Reveal from '../ui/Reveal.jsx';
import { SOCIAL_ICONS } from './SocialIcons.jsx';
import './footer.css';

function FooterLink({ link }) {
  const { open } = useLegal();
  const slug = !link.external && LEGAL_PATHS[link.href];
  if (slug) return <a className="pf-link" href={link.href} onClick={(e) => { e.preventDefault(); open(slug); }}>{link.label}</a>;
  return link.external ? (
    <a className="pf-link" href={link.href} target="_blank" rel="noopener noreferrer">{link.label}</a>
  ) : (
    <Link className="pf-link" to={link.href}>{link.label}</Link>
  );
}

export default function PublicFooter() {
  const brand = useBrand();
  const { data } = useFooterData();
  const { isHidden } = useLegal();
  if (!data) return <footer className="pf" aria-hidden="true" />;

  const { badges = [], social = [], quick, destinations, offices } = data;
  const legal = (data.legal || []).filter((l) => l.external || !isHidden(l.href)); // legal pages switched off in admin
  const copyright = (data.copyright || '').replace(/\{year\}/gi, String(new Date().getFullYear()));
  const hasOffices = offices && (offices.items.length > 0 || offices.email || offices.hours);

  return (
    <footer className="pf">
      <div className="pf-wrap">
        <div className="pf-grid">
          <Reveal className="pf-brand">
            <Link to="/" className="pf-logo" aria-label={`${brand.name} home`}>
              <img src={brand.footerLogo} alt="" />
              <span>
                <strong>{brand.name}</strong>
                {brand.tagline && <small>{brand.tagline}</small>}
              </span>
            </Link>
            {data.description && <p className="pf-desc">{data.description}</p>}
            {badges.length > 0 && (
              <ul className="pf-badges">
                {badges.map((b, i) => <li key={i} className="pf-badge">{b.label}</li>)}
              </ul>
            )}
            {social.length > 0 && (
              <ul className="pf-social" aria-label="Follow us">
                {social.map((s) => (
                  <li key={s.key}>
                    <a className={`pf-soc pf-soc--${s.key}`} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label} title={s.label}>{SOCIAL_ICONS[s.key]}</a>
                  </li>
                ))}
              </ul>
            )}
          </Reveal>

          {quick?.links.length > 0 && (
            <Reveal delay={90} className="pf-col">
              {quick.title && <h3 className="pf-title">{quick.title}</h3>}
              <ul className="pf-list">
                {quick.links.map((l, i) => <li key={i}><FooterLink link={l} /></li>)}
              </ul>
            </Reveal>
          )}

          {destinations?.names.length > 0 && (
            <Reveal delay={180} className="pf-col pf-col--dest">
              {destinations.title && <h3 className="pf-title">{destinations.title}</h3>}
              <ul className="pf-list pf-list--two">
                {destinations.names.map((n, i) => <li key={i} className="pf-text">{n}</li>)}
              </ul>
            </Reveal>
          )}

          {hasOffices && (
            <Reveal delay={270} className="pf-col">
              {offices.title && <h3 className="pf-title">{offices.title}</h3>}
              <ul className="pf-contacts">
                {offices.items.map((o, i) => (
                  <li key={o.digits} className="pf-office">
                    <span className="pf-ico">{i === 0 ? <Phone size={18} aria-hidden="true" /> : <MessageSquareText size={18} aria-hidden="true" />}</span>
                    <span className="pf-office-text">
                      <a className="pf-num" href={`tel:+${o.digits}`}>{o.number}</a>
                      {o.text && <small>{o.text}</small>}
                    </span>
                  </li>
                ))}
                {offices.email && (
                  <li className="pf-office">
                    <span className="pf-ico"><Mail size={18} aria-hidden="true" /></span>
                    <a className="pf-mail" href={`mailto:${offices.email}`}>{offices.email}</a>
                  </li>
                )}
                {offices.hours && (
                  <li className="pf-office">
                    <span className="pf-ico"><Clock size={18} aria-hidden="true" /></span>
                    <span className="pf-hours">{offices.hours}</span>
                  </li>
                )}
              </ul>
            </Reveal>
          )}
        </div>

        <Reveal className="pf-bottom">
          <p>{copyright}</p>
          {legal.length > 0 && (
            <nav aria-label="Legal" className="pf-legal">
              {legal.map((l, i) => (
                <Fragment key={i}>
                  {i > 0 && <span className="pf-dot" aria-hidden="true" />}
                  <FooterLink link={l} />
                </Fragment>
              ))}
            </nav>
          )}
        </Reveal>

        {brand.credit && (
          <div className="pf-creditrow">
            <p className="pf-credit">Designed &amp; Developed by{' '}
              {brand.credit.link ? <a href={brand.credit.link} target="_blank" rel="noopener noreferrer">{brand.credit.company}</a> : brand.credit.company}
            </p>
          </div>
        )}
      </div>
    </footer>
  );
}
