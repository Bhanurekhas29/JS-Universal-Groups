import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { mediaUrl } from '../../config/brand.js';
import { useDivisionsData } from '../../context/useDivisionsData.js';
import Reveal from '../ui/Reveal.jsx';
import './divisions.css';

function CardButton({ b }) {
  const inner = (<><span>{b.label}</span><ArrowRight size={18} aria-hidden="true" /></>);
  return b.external
    ? <a className="dv-btn" href={b.href} target="_blank" rel="noopener noreferrer">{inner}</a>
    : <Link className="dv-btn" to={b.href}>{inner}</Link>;
}

function Card({ c, as: Tag = 'article', ...rest }) {
  return (
    <Tag {...rest}>
      {c.image && (
        <div className="dv-img">
          <img src={mediaUrl(c.image)} alt={c.alt} loading="lazy" />
        </div>
      )}
      <div className="dv-body">
        {c.label && <p className="dv-label">{c.label}</p>}
        <h3 className="dv-card-title">{c.title}</h3>
        {c.description && <p className="dv-desc">{c.description}</p>}
      </div>
      {(c.button || c.side_text) && (
        <div className="dv-foot">
          {c.button && <CardButton b={c.button} />}
          {c.side_text && <span className="dv-side">{c.side_text}</span>}
        </div>
      )}
    </Tag>
  );
}

// More than three cards: a swipeable carousel (3 on desktop, 2 on tablet, 1 on phones) moved by arrows, dots, swipe or arrow keys. No auto-sliding.
function CardCarousel({ cards }) {
  const track = useRef(null);
  const [index, setIndex] = useState(0);
  const [dots, setDots] = useState(cards.length);

  const measure = useCallback(() => {
    const el = track.current;
    const first = el?.firstElementChild;
    if (!el || !first) return null;
    const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
    const step = first.getBoundingClientRect().width + gap;
    const visible = Math.max(1, Math.round((el.clientWidth + gap) / step));
    return { el, step, visible, total: Math.max(1, cards.length - visible + 1) };
  }, [cards.length]);

  const update = useCallback(() => {
    const m = measure();
    if (!m) return;
    setDots(m.total);
    const atEnd = m.el.scrollLeft + m.el.clientWidth >= m.el.scrollWidth - 2;
    setIndex(atEnd ? m.total - 1 : Math.min(m.total - 1, Math.round(m.el.scrollLeft / m.step)));
  }, [measure]);

  useEffect(() => {
    update();
    const el = track.current;
    window.addEventListener('resize', update);
    el?.addEventListener('scroll', update, { passive: true });
    return () => { window.removeEventListener('resize', update); el?.removeEventListener('scroll', update); };
  }, [update]);

  const behavior = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  const go = (dir) => { const m = measure(); if (m) m.el.scrollBy({ left: dir * m.step, behavior }); };
  const goTo = (i) => { const m = measure(); if (m) m.el.scrollTo({ left: i * m.step, behavior }); };
  const onKey = (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
  };

  return (
    <Reveal className="dv-carousel" role="region" aria-roledescription="carousel" aria-label="Divisions">
      <div className="dv-track" ref={track} tabIndex={0} onKeyDown={onKey}>
        {cards.map((c, i) => <Card key={i} c={c} className="dv-card dv-slide" />)}
      </div>
      {dots > 1 && (
        <div className="dv-nav">
          <button type="button" className="dv-arrow" aria-label="Previous card" disabled={index === 0} onClick={() => go(-1)}><ChevronLeft size={22} aria-hidden="true" /></button>
          <div className="dv-dots">
            {Array.from({ length: dots }, (_, i) => (
              <button key={i} type="button" className={`dv-dot${i === index ? ' is-active' : ''}`} aria-label={`Go to position ${i + 1} of ${dots}`} aria-current={i === index} onClick={() => goTo(i)}><span /></button>
            ))}
          </div>
          <button type="button" className="dv-arrow" aria-label="Next card" disabled={index >= dots - 1} onClick={() => go(1)}><ChevronRight size={22} aria-hidden="true" /></button>
        </div>
      )}
    </Reveal>
  );
}

export default function Divisions() {
  const data = useDivisionsData();
  if (!data || (!data.heading && data.cards.length === 0)) return null;

  const bg = data.bg_image ? { backgroundImage: `url("${mediaUrl(data.bg_image)}")` } : undefined;

  return (
    <section className={`dv${data.bg_image ? ' dv--photo' : ''}`} aria-labelledby="dv-title">
      {bg && <div className="dv-bg" style={bg} aria-hidden="true" />}
      <div className="dv-wrap">
        <Reveal variant="left" className="dv-head">
          <h2 id="dv-title" className="dv-title">{data.heading}</h2>
          {data.paragraph && <p className="dv-para">{data.paragraph}</p>}
        </Reveal>

        {data.cards.length > 3 ? (
          <CardCarousel cards={data.cards} />
        ) : data.cards.length > 0 && (
          <div className={`dv-grid dv-grid--${data.cards.length}`}>
            {data.cards.map((c, i) => (
              <Card key={i} c={c} as={Reveal} delay={i * 130} variant={['left', 'zoom', 'right'][i % 3]} className="dv-card" />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
