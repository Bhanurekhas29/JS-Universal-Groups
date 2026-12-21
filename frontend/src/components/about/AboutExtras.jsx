import { Link } from 'react-router-dom';
import { ArrowRight, MessageSquareText } from 'lucide-react';
import { useAboutSections } from '../../context/useAboutSections.js';
import { JobIcon } from '../../config/jobIcons.jsx';
import { mediaUrl } from '../../config/brand.js';
import Reveal from '../ui/Reveal.jsx';
import './about-extras.css';
import '../banner/banner.css';

// About page: Company Overview, What We Stand For, Charitable Trust band and Connect banner.
// Content is edited in Admin > Pages > About; a section with nothing to show renders nothing.

export function AboutOverview() {
  const d = useAboutSections()?.overview;
  if (!d) return null;
  return (
    <section className="ax ax--light" aria-labelledby="ax-ov-title">
      <div className="ax-wrap ax-ov">
        <Reveal variant="left" className="ax-ov-text">
          <h2 id="ax-ov-title" className="ax-title">{d.heading}</h2>
          {d.paragraphs.map((p, i) => <p key={i} className="ax-para">{p}</p>)}
        </Reveal>
        {d.rows.length > 0 && (
          <Reveal variant="right" delay={120} className="ax-profile">
            {d.profile_title && <h3 className="ax-profile-title">{d.profile_title}</h3>}
            <dl>
              {d.rows.map((r, i) => (
                <div key={i} className="ax-row"><dt>{r.label}</dt><dd>{r.value}</dd></div>
              ))}
            </dl>
          </Reveal>
        )}
      </div>
    </section>
  );
}

export function AboutStand() {
  const d = useAboutSections()?.stand;
  if (!d) return null;
  return (
    <section className="ax ax--white" aria-labelledby="ax-st-title">
      <div className="ax-wrap">
        <Reveal variant="zoom" className="ax-center"><h2 id="ax-st-title" className="ax-ribbon">{d.heading}</h2></Reveal>
        <Reveal as="ul" className="ax-tiles seq">
          {d.tiles.map((t, i) => (
            <li key={`${i}-${t.title}`} className="ax-tile" style={{ '--i': i % 3 }}>
              <span className="ax-icon"><JobIcon name={t.icon} size={32} /></span>
              <h3 className="ax-tile-name">{t.title}</h3>
              {t.description && <p className="ax-tile-desc">{t.description}</p>}
            </li>
          ))}
        </Reveal>
      </div>
    </section>
  );
}

export function AboutTrust() {
  const d = useAboutSections()?.trust;
  if (!d) return null;
  return (
    <section className="ax ax--light ax-trust" aria-labelledby="ax-tr-title">
      <div className={`ax-wrap ax-trust-in${d.image ? ' ax-trust-in--photo' : ''}`}>
        {d.image && (
          <Reveal variant="left" className="ax-trust-photo">
            <img src={mediaUrl(d.image)} alt={d.image_alt || ''} loading="lazy" />
          </Reveal>
        )}
        <div className="ax-trust-body">
          <Reveal variant="right">
            <h2 id="ax-tr-title" className="ax-title">{d.heading}</h2>
            {d.paragraph && <p className="ax-para">{d.paragraph}</p>}
          </Reveal>
          {d.activities.length > 0 && (
            <div className="ax-acts">
              {d.activities_heading && <Reveal><h3 className="ax-acts-title">{d.activities_heading}</h3></Reveal>}
              <Reveal as="ul" className="ax-acts-grid seq">
                {d.activities.map((a, i) => (
                  <li key={i} className="ax-act" style={{ '--i': i % 3 }}>
                    <h4>{a.title}</h4>
                    {(a.place || a.date) && <p className="ax-act-meta">{[a.place, a.date].filter(Boolean).join(' · ')}</p>}
                    {a.description && <p>{a.description}</p>}
                  </li>
                ))}
              </Reveal>
            </div>
          )}
          {d.button && (
            <Reveal delay={120}>
              {d.button.external
                ? <a className="ax-trust-btn" href={d.button.href} target="_blank" rel="noopener noreferrer"><span>{d.button.label}</span><ArrowRight size={18} aria-hidden="true" /></a>
                : <Link className="ax-trust-btn" to={d.button.href}><span>{d.button.label}</span><ArrowRight size={18} aria-hidden="true" /></Link>}
            </Reveal>
          )}
        </div>
      </div>
    </section>
  );
}

export function AboutConnect() {
  const d = useAboutSections()?.connect;
  if (!d) return null;
  return (
    <section className="cb" aria-labelledby="ax-cn-title">
      <Reveal variant="zoom" className="cb-box">
        <div className="cb-text">
          <h2 id="ax-cn-title" className="cb-title">{d.heading}</h2>
          {d.paragraph && <p className="cb-para">{d.paragraph}</p>}
        </div>
        {d.buttons.length > 0 && (
          <div className="cb-actions">
            {d.buttons.map((b, i) => {
              const inner = (<>{b.kind === 'whatsapp' && <MessageSquareText size={20} aria-hidden="true" className="cb-ico" />}<span>{b.label}</span></>);
              const cls = `cb-btn cb-btn--${b.tone}`;
              return b.external
                ? <a key={i} className={cls} href={b.href} target="_blank" rel="noopener noreferrer">{inner}</a>
                : <Link key={i} className={cls} to={b.href} state={{ toForm: true }}>{inner}</Link>;
            })}
          </div>
        )}
      </Reveal>
    </section>
  );
}

// Heading shown above the two desk cards.
export function useDesksHeading() {
  return useAboutSections()?.desks_heading || '';
}
