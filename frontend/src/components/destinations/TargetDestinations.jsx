import { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { useTargetDestinationsData } from '../../context/useTargetDestinationsData.js';
import Reveal from '../ui/Reveal.jsx';
import './destinations.css';

export default function TargetDestinations() {
  const data = useTargetDestinationsData();
  const [shown, setShown] = useState(0);
  const sectionRef = useRef(null);
  if (!data || (!data.heading && data.cards.length === 0)) return null;

  const step = data.initial_count || 8;
  const total = data.cards.length;
  const visibleCount = Math.max(step, shown);
  const expanded = visibleCount >= total;
  const hasMore = total > step;
  const onToggle = () => {
    if (expanded) {
      setShown(step);
      sectionRef.current?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    } else {
      setShown(visibleCount + step);
    }
  };
  const link = data.link;
  const linkInner = link && (<><span>{link.label}</span><ArrowRight size={17} aria-hidden="true" /></>);

  return (
    <section className="td" ref={sectionRef} aria-labelledby="td-title">
      <div className="td-wrap">
        <Reveal variant="left" className="td-head">
          <div className="td-head-text">
            <h2 id="td-title" className="td-title">{data.heading}</h2>
            {data.paragraph && <p className="td-para">{data.paragraph}</p>}
          </div>
          {link && (link.external
            ? <a className="td-link" href={link.href} target="_blank" rel="noopener noreferrer">{linkInner}</a>
            : <Link className="td-link" to={link.href}>{linkInner}</Link>)}
        </Reveal>

        {data.cards.length > 0 && (
          <ul className="td-grid">
            {data.cards.slice(0, visibleCount).map((c, i) => (
              <Reveal as="li" key={i} delay={(i % 4) * 90 + (i < step ? Math.floor(i / 4) * 60 : 0)} variant="zoom" className="td-card">
                <h3 className="td-country">{c.country}</h3>
                {c.roles && <p className="td-roles">{c.roles}</p>}
              </Reveal>
            ))}
          </ul>
        )}
        {hasMore && (
          <div className="td-more">
            <button type="button" className="td-morebtn" onClick={onToggle} aria-expanded={expanded}>
              {expanded ? data.less_label : data.more_label}
              <ChevronDown size={18} aria-hidden="true" className={expanded ? 'is-up' : ''} />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
