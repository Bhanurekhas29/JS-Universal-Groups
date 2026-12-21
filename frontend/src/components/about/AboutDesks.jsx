import { useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { useAboutDesksData } from '../../context/useAboutDesksData.js';
import { useDesksHeading } from './AboutExtras.jsx';
import Reveal from '../ui/Reveal.jsx';
import './about-desks.css';

export default function AboutDesks() {
  const data = useAboutDesksData();
  const heading = useDesksHeading();
  const [shown, setShown] = useState(0);
  const ref = useRef(null);
  if (!data || data.cards.length === 0) return null;

  const step = data.initial_count || 4;
  const visibleCount = Math.max(step, shown);
  const expanded = visibleCount >= data.cards.length;
  const onToggle = () => {
    if (expanded) {
      setShown(step);
      ref.current?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    } else {
      setShown(visibleCount + step);
    }
  };

  return (
    <section className="ad" ref={ref} aria-label="Our desks">
      <div className="ad-wrap">
        {heading && <Reveal variant="zoom" className="ax-center"><h2 className="ax-ribbon">{heading}</h2></Reveal>}
        <Reveal as="ul" className="ad-grid seq">
          {data.cards.slice(0, visibleCount).map((c, i) => (
            <li key={`${i}-${c.title}`} className="ad-card" style={{ '--i': i % 3 }}>
              {c.label && <p className="ad-label">{c.label}</p>}
              <h3 className="ad-title">{c.title}</h3>
              {c.description && <p className="ad-desc">{c.description}</p>}
              {c.number && (c.href
                ? <a className="ad-wa" href={c.href} target="_blank" rel="noopener noreferrer">WhatsApp: {c.number}</a>
                : <p className="ad-wa">WhatsApp: {c.number}</p>)}
            </li>
          ))}
        </Reveal>
        {data.cards.length > step && (
          <div className="ad-more">
            <button type="button" className="ad-morebtn" onClick={onToggle} aria-expanded={expanded}>
              {expanded ? data.less_label : data.more_label}
              <ChevronDown size={18} aria-hidden="true" className={expanded ? 'is-up' : ''} />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
