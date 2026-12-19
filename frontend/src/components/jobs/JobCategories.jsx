import { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { useJobCategoriesData } from '../../context/useJobCategoriesData.js';
import { JobIcon } from '../../config/jobIcons.jsx';
import { mediaUrl } from '../../config/brand.js';
import Reveal from '../ui/Reveal.jsx';
import './jobs.css';

export default function JobCategories() {
  const data = useJobCategoriesData();
  const [shown, setShown] = useState(0);
  const sectionRef = useRef(null);
  if (!data || (!data.heading && data.cards.length === 0)) return null;

  const step = data.initial_count || 8;
  const total = data.cards.length;
  const visibleCount = Math.max(step, shown);
  const expanded = visibleCount >= total;
  const onToggle = () => {
    if (expanded) {
      setShown(step);
      sectionRef.current?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    } else {
      setShown(visibleCount + step);
    }
  };
  const btn = data.button;
  const btnInner = btn && (<><span>{btn.label}</span><ArrowRight size={18} aria-hidden="true" /></>);

  return (
    <section className={`jc${data.bg_image ? ' jc--photo' : ''}`} ref={sectionRef} aria-labelledby="jc-title">
      {data.bg_image && <div className="jc-bg" style={{ backgroundImage: `url("${mediaUrl(data.bg_image)}")` }} aria-hidden="true" />}
      <div className="jc-wrap">
        <Reveal variant="left" className="jc-head">
          <div className="jc-head-text">
            <h2 id="jc-title" className="jc-title">{data.heading}</h2>
            {data.paragraph && <p className="jc-para">{data.paragraph}</p>}
          </div>
          {btn && (btn.external
            ? <a className="jc-btn" href={btn.href} target="_blank" rel="noopener noreferrer">{btnInner}</a>
            : <Link className="jc-btn" to={btn.href}>{btnInner}</Link>)}
        </Reveal>

        {total > 0 && (
          <ul className="jc-grid">
            {data.cards.slice(0, visibleCount).map((c, i) => (
              <Reveal as="li" key={i} delay={(i % 4) * 90 + (i < step ? Math.floor(i / 4) * 60 : 0)} variant="flip" className="jc-card">
                <span className="jc-icon"><JobIcon name={c.icon} size={28} /></span>
                <h3 className="jc-name">{c.title}</h3>
                {c.description && <p className="jc-desc">{c.description}</p>}
              </Reveal>
            ))}
          </ul>
        )}
        {total > step && (
          <div className="jc-more">
            <button type="button" className="jc-morebtn" onClick={onToggle} aria-expanded={expanded}>
              {expanded ? data.less_label : data.more_label}
              <ChevronDown size={18} aria-hidden="true" className={expanded ? 'is-up' : ''} />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
