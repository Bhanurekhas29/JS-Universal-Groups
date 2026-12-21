import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, ArrowRight } from 'lucide-react';
import { useAboutEcoData } from '../../context/useAboutEcoData.js';
import { JobIcon } from '../../config/jobIcons.jsx';
import Reveal from '../ui/Reveal.jsx';
import './about-eco.css';

export default function AboutEcosystem() {
  const data = useAboutEcoData();
  const [shown, setShown] = useState(0);
  const ref = useRef(null);
  if (!data || (!data.heading && data.cards.length === 0)) return null;

  const step = data.initial_count || 6;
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
    <section className="ae" ref={ref} aria-labelledby="ae-title">
      <div className="ae-wrap">
        <Reveal><h2 id="ae-title" className="ae-title">{data.heading}</h2></Reveal>
        {data.cards.length > 0 && (
          <Reveal as="ul" className="ae-grid seq">
            {data.cards.slice(0, visibleCount).map((c, i) => (
              <li key={`${i}-${c.title}`} className="ae-card" style={{ '--i': i % 3 }}>
                <span className="ae-icon"><JobIcon name={c.icon} size={36} strokeWidth={2} /></span>
                <h3 className="ae-name">{c.title}</h3>
                {c.description && <p className="ae-desc">{c.description}</p>}
                {c.button && <Link className="ae-btn" to={c.button.href}><span>{c.button.label}</span><ArrowRight size={18} aria-hidden="true" /></Link>}
              </li>
            ))}
          </Reveal>
        )}
        {data.cards.length > step && (
          <div className="ae-more">
            <button type="button" className="ae-morebtn" onClick={onToggle} aria-expanded={expanded}>
              {expanded ? data.less_label : data.more_label}
              <ChevronDown size={18} aria-hidden="true" className={expanded ? 'is-up' : ''} />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
