import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import { useJobOppsData } from '../../context/useJobOppsData.js';
import { JobIcon } from '../../config/jobIcons.jsx';
import { mediaUrl } from '../../config/brand.js';
import Reveal from '../ui/Reveal.jsx';
import './opportunities.css';

export default function JobOpportunities() {
  const data = useJobOppsData();
  const [filter, setFilter] = useState('all');
  const [shown, setShown] = useState(0);
  const sectionRef = useRef(null);

  const countryName = useMemo(() => Object.fromEntries((data?.countries || []).map((c) => [c.id, c.name])), [data]);
  if (!data || (!data.heading && data.cards.length === 0)) return null;

  const matching = filter === 'all' ? data.cards : data.cards.filter((c) => c.countries.includes(filter));
  const step = data.initial_count || 8;
  const visibleCount = Math.max(step, shown);
  const expanded = visibleCount >= matching.length;
  const counter = (data.count_label || '').replace('{count}', matching.length);

  const pick = (id) => { setFilter(id); setShown(0); };
  const onToggle = () => {
    if (expanded) {
      setShown(step);
      sectionRef.current?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    } else {
      setShown(visibleCount + step);
    }
  };

  return (
    <section className={`jo${data.bg_image ? ' jo--photo' : ''}`} ref={sectionRef} aria-labelledby="jo-title">
      {data.bg_image && <div className="jo-bg" style={{ backgroundImage: `url("${mediaUrl(data.bg_image)}")` }} aria-hidden="true" />}
      <div className="jo-wrap">
        <Reveal className="jo-head">
          <div>
            <h2 id="jo-title" className="jo-title">{data.heading}</h2>
            {data.subtitle && <p className="jo-sub">{data.subtitle}</p>}
          </div>
          {counter && <p className="jo-count" aria-live="polite">{counter}</p>}
        </Reveal>

        {data.countries.length > 0 && (
          <Reveal className="jo-filter" delay={80}>
            <div className="jo-chips" role="group" aria-label="Filter by country">
              <button type="button" className={`jo-chip${filter === 'all' ? ' is-on' : ''}`} aria-pressed={filter === 'all'} onClick={() => pick('all')}>{data.all_label}</button>
              {data.countries.map((c) => (
                <button key={c.id} type="button" className={`jo-chip${filter === c.id ? ' is-on' : ''}`} aria-pressed={filter === c.id} onClick={() => pick(c.id)}>{c.name}</button>
              ))}
            </div>
          </Reveal>
        )}

        {matching.length > 0 ? (
          <Reveal as="ul" className="jo-grid seq" key={filter}>
            {matching.slice(0, visibleCount).map((c, i) => (
              <li key={`${filter}-${i}-${c.title}`} className="jo-card" style={{ '--i': i % 4 }}>
                <div className="jo-card-top">
                  <span className="jo-icon"><JobIcon name={c.icon} size={28} /></span>
                  {c.tag && <span className="jo-tag">{c.tag}</span>}
                </div>
                <h3 className="jo-name">{c.title}</h3>
                {c.countries.length > 0 && <p className="jo-where">{c.countries.map((id) => countryName[id]).join(', ')}</p>}
                {c.description && <p className="jo-desc">{c.description}</p>}
                {c.btn_label && (
                  <div className="jo-foot"><Link className="jo-btn" to={`/contact?job=${encodeURIComponent(c.title)}`}>{c.btn_label}</Link></div>
                )}
              </li>
            ))}
          </Reveal>
        ) : (
          <p className="jo-empty">{data.empty_text}</p>
        )}

        {matching.length > step && (
          <div className="jo-more">
            <button type="button" className="jo-morebtn" onClick={onToggle} aria-expanded={expanded}>
              {expanded ? data.less_label : data.more_label}
              <ChevronDown size={18} aria-hidden="true" className={expanded ? 'is-up' : ''} />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
