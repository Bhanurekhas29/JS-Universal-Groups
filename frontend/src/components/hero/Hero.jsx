import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { mediaUrl } from '../../config/brand.js';
import { useHeroData } from '../../context/HeroContext.jsx';
import CountUp from './CountUp.jsx';
import './hero.css';

function HeroButton({ b }) {
  const cls = `hero-btn hero-btn--${b.style}`;
  const inner = (<><span>{b.label}</span>{b.style === 'primary' && <ArrowRight size={19} aria-hidden="true" />}</>);
  return b.external
    ? <a className={cls} href={b.href} target="_blank" rel="noopener noreferrer">{inner}</a>
    : <Link className={cls} to={b.href}>{inner}</Link>;
}

export default function Hero() {
  const data = useHeroData();
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const slides = data?.slides || [];

  useEffect(() => { if (active >= slides.length) setActive(0); }, [slides.length, active]);

  // Slideshow: advances every 5 seconds, paused on hover/touch and for "reduce motion"
  useEffect(() => {
    if (slides.length < 2 || paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const t = setInterval(() => setActive((a) => (a + 1) % slides.length), 5000);
    return () => clearInterval(t);
  }, [slides.length, paused]);

  if (!data) return <section className="hero hero--loading" aria-hidden="true" />;

  const cur = slides[active] || slides[0];

  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-wrap">
        <div className="hero-text">
          {(data.pill || data.side_text) && (
            <div className="hero-tags hero-in" style={{ '--d': '0ms' }}>
              {data.pill && <span className="hero-pill">{data.pill}</span>}
              {data.side_text && <span className="hero-side">{data.side_text}</span>}
            </div>
          )}
          <h1 id="hero-title" className="hero-title hero-in" style={{ '--d': '120ms' }}>{data.headline}</h1>
          {data.paragraph && <p className="hero-para hero-in" style={{ '--d': '240ms' }}>{data.paragraph}</p>}
          {data.buttons.length > 0 && (
            <div className="hero-actions hero-in" style={{ '--d': '360ms' }}>
              {data.buttons.map((b, i) => <HeroButton key={i} b={b} />)}
            </div>
          )}
        </div>

        {slides.length > 0 && (
          <div
            className="hero-card hero-card-in"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onTouchStart={() => setPaused(true)}
            onTouchEnd={() => setPaused(false)}
            onFocus={() => setPaused(true)}
            onBlur={() => setPaused(false)}
            role="group"
            aria-roledescription="carousel"
            aria-label="Highlights"
          >
            <div className="hero-media">
              {slides.map((s, i) => (
                <img key={s.image} className={`hero-img${i === active ? ' is-active' : ''}`} src={mediaUrl(s.image)} alt={i === active ? s.alt : ''} aria-hidden={i !== active} loading={i === 0 ? 'eager' : 'lazy'} />
              ))}
              {slides.length > 1 && (
                <div className="hero-dots">
                  {slides.map((s, i) => (
                    <button key={s.image} type="button" className={`hero-dot${i === active ? ' is-active' : ''}`} aria-label={`Show slide ${i + 1} of ${slides.length}`} aria-current={i === active} onClick={() => setActive(i)}><span /></button>
                  ))}
                </div>
              )}
            </div>
            {(cur.title || cur.text || cur.number) && (
              <div className="hero-cap" key={active} aria-live="polite">
                <div className="hero-cap-text">
                  {cur.title && <strong>{cur.title}</strong>}
                  {cur.text && <span>{cur.text}</span>}
                </div>
                {cur.number && <div className="hero-num"><CountUp value={cur.number} /></div>}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
