import { useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { useRePortfolioData } from '../../context/useRePortfolioData.js';
import { mediaUrl } from '../../config/brand.js';
import Reveal from '../ui/Reveal.jsx';
import './realestate-portfolio.css';

export default function RealEstatePortfolio() {
  const data = useRePortfolioData();
  const [filter, setFilter] = useState('');
  const [shown, setShown] = useState(0);
  const ref = useRef(null);
  if (!data || (!data.heading && data.cards.length === 0)) return null;

  const chips = data.types || [];
  const active = chips.includes(filter) ? filter : '';
  const list = active ? data.cards.filter((c) => c.type === active) : data.cards;
  const step = data.initial_count || 6;
  const visibleCount = Math.max(step, shown);
  const expanded = visibleCount >= list.length;
  const reduce = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const onToggle = () => {
    if (expanded) {
      setShown(step);
      ref.current?.scrollIntoView({ behavior: reduce() ? 'auto' : 'smooth', block: 'start' });
    } else {
      setShown(visibleCount + step);
    }
  };
  const pick = (t) => { setFilter(t); setShown(0); };
  const toForm = () => document.getElementById('re-enquiry')?.scrollIntoView({ behavior: reduce() ? 'auto' : 'smooth', block: 'start' });

  return (
    <section className="rp" ref={ref} aria-labelledby="rp-title">
      <div className="rp-wrap">
        <div className="rp-head">
          <Reveal className="rp-intro">
            <h2 id="rp-title" className="rp-title">{data.heading}</h2>
            {data.subtitle && <p className="rp-sub">{data.subtitle}</p>}
          </Reveal>
          {chips.length > 0 && (
            <div className="rp-chips" role="group" aria-label="Filter properties">
              {[{ v: '', l: data.all_label }, ...chips.map((t) => ({ v: t, l: t }))].map((c) => (
                <button key={c.v || '__all'} type="button" className={`rp-chip${active === c.v ? ' is-active' : ''}`} aria-pressed={active === c.v} onClick={() => pick(c.v)}>{c.l}</button>
              ))}
            </div>
          )}
        </div>
        {list.length > 0 && (
          <ul className="rp-grid">
            {list.slice(0, visibleCount).map((c, i) => (
              <Reveal as="li" key={`${active}-${i}-${c.title}`} delay={(i % 3) * 90} className="rp-card">
                {c.image && <div className="rp-img"><img src={mediaUrl(c.image)} alt={c.alt || ''} loading="lazy" /></div>}
                <div className="rp-body">
                  <div className="rp-meta">
                    {c.area ? <span className="rp-area">{c.area}</span> : <span />}
                    <span className="rp-type">{c.type}</span>
                  </div>
                  <h3 className="rp-name">{c.title}</h3>
                  {c.description && <p className="rp-desc">{c.description}</p>}
                </div>
                {(c.price || c.btn_label) && (
                  <div className="rp-foot">
                    {c.price ? <span className="rp-price">{c.price}</span> : <span />}
                    {c.btn_label && <button type="button" className="rp-btn" onClick={toForm}>{c.btn_label}</button>}
                  </div>
                )}
              </Reveal>
            ))}
          </ul>
        )}
        {list.length > step && (
          <div className="rp-more">
            <button type="button" className="rp-morebtn" onClick={onToggle} aria-expanded={expanded}>
              {expanded ? data.less_label : data.more_label}
              <ChevronDown size={18} aria-hidden="true" className={expanded ? 'is-up' : ''} />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
