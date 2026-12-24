import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Star } from 'lucide-react';
import { api } from '../../services/api.js';
import { mediaUrl } from '../../config/brand.js';
import Reveal from '../ui/Reveal.jsx';
import './testimonials.css';

// Home page reviews, edited in Admin > Pages > Testimonials. 3 cards on a computer, 2 on a tablet, 1 on a phone.
const CACHE_KEY = 'jsg_testimonials_cache';
const readCache = () => { try { return JSON.parse(localStorage.getItem(CACHE_KEY)) || null; } catch { return null; } };
const initials = (name) => name.trim().split(/\s+/).slice(0, 2).map((w) => Array.from(w)[0] || '').join('').toUpperCase();

function Stars({ value }) {
  return (
    <span className="tst-stars" role="img" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => <Star key={n} size={17} aria-hidden="true" className={n <= Math.round(value) ? 'is-on' : ''} />)}
    </span>
  );
}

function Card({ t }) {
  const text = useRef(null);
  const [open, setOpen] = useState(false);
  const [long, setLong] = useState(false);
  // "Read more" only appears when the four visible lines cut something off
  useLayoutEffect(() => {
    const el = text.current;
    if (!el || open) return undefined;
    const check = () => setLong(el.scrollHeight > el.clientHeight + 2);
    check();
    if (!('ResizeObserver' in window)) return undefined;
    const ro = new ResizeObserver(check);
    ro.observe(el);
    return () => ro.disconnect();
  }, [open, t.body]);

  return (
    <article className={`tst-card${t.show_as === 'none' ? ' tst-card--plain' : ''}`}>
      {t.show_as !== 'none' && (
        <span className="tst-av" aria-hidden="true">
          <span>{t.show_as === 'photo' && t.photo ? <img src={mediaUrl(t.photo)} alt="" loading="lazy" /> : initials(t.name)}</span>
        </span>
      )}
      <h3 className="tst-name">{t.name}</h3>
      <p className="tst-src">Google review</p>
      <Stars value={t.rating} />
      <span className="tst-rule" aria-hidden="true" />
      <p ref={text} className={`tst-text${open ? ' is-open' : ''}`}>{t.body}</p>
      {(long || open)
        ? <button type="button" className="tst-read" aria-expanded={open} onClick={() => setOpen((v) => !v)}>{open ? 'Read less' : 'Read more'}</button>
        : <span className="tst-read-space" aria-hidden="true" />}
    </article>
  );
}

function Carousel({ items }) {
  const track = useRef(null);
  const [state, setState] = useState({ page: 0, pages: 1 });

  // A "page" is the cards on screen: 3 on a computer, 2 on a tablet, 1 on a phone. The last page lines up with the end.
  const measure = useCallback(() => {
    const el = track.current;
    const first = el?.firstElementChild;
    if (!first) return null;
    const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
    const step = first.offsetWidth + gap; // offsetWidth ignores the entrance transform
    const visible = Math.max(1, Math.round((el.clientWidth + gap) / step));
    const pages = Math.max(1, Math.ceil(items.length / visible));
    const left = (i) => Math.min(i * visible * step, el.scrollWidth - el.clientWidth);
    return { el, pages, left };
  }, [items.length]);

  const update = useCallback(() => {
    const m = measure();
    if (!m) return;
    let page = 0;
    for (let i = 1; i < m.pages; i += 1) {
      if (Math.abs(m.left(i) - m.el.scrollLeft) < Math.abs(m.left(page) - m.el.scrollLeft)) page = i;
    }
    setState((s) => (s.page === page && s.pages === m.pages ? s : { page, pages: m.pages }));
  }, [measure]);

  useEffect(() => {
    update();
    const el = track.current;
    window.addEventListener('resize', update);
    el?.addEventListener('scroll', update, { passive: true });
    return () => { window.removeEventListener('resize', update); el?.removeEventListener('scroll', update); };
  }, [update]);

  const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  // Slide to the page while its cards glide in one after another from the direction of travel.
  const goTo = (i) => {
    const m = measure();
    if (!m) return;
    const from = m.el.scrollLeft;
    const to = m.left(i);
    m.el.scrollTo({ left: to, behavior });
    if (behavior === 'auto' || Math.abs(to - from) < 1) return;
    const dir = to > from ? 1 : -1;
    const slides = [...m.el.children];
    const start = slides[0].offsetLeft;
    slides
      .filter((s) => s.offsetLeft - start >= to - 2 && s.offsetLeft - start < to + m.el.clientWidth - 2)
      .forEach((s, n, shown) => {
        s.firstElementChild?.animate?.(
          [{ opacity: 0, transform: `translateX(${dir * 60}px) scale(0.92)` }, { opacity: 1, transform: 'none' }],
          { duration: 750, delay: 120 + (dir > 0 ? n : shown.length - 1 - n) * 130, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'backwards' },
        );
      });
  };
  const onKey = (e) => {
    if (e.target !== track.current) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); goTo(Math.min(state.pages - 1, state.page + 1)); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(Math.max(0, state.page - 1)); }
  };
  const { page, pages } = state;

  return (
    <Reveal className="tst-carousel" role="region" aria-roledescription="carousel" aria-label="Reviews">
      <ul className={`tst-track${items.length < 3 ? ' tst-track--few' : ''}`} ref={track} tabIndex={0} onKeyDown={onKey}>
        {items.map((t, i) => <li key={t.id} className="tst-slide" style={{ '--i': i % 3 }}><Card t={t} /></li>)}
      </ul>
      {pages > 1 && (
        <div className="tst-nav">
          <button type="button" className="tst-arrow" aria-label="Previous reviews" disabled={page === 0} onClick={() => goTo(page - 1)}><ChevronLeft size={22} aria-hidden="true" /></button>
          {pages <= 10 ? (
            <div className="tst-dots">
              {Array.from({ length: pages }, (_, i) => (
                <button key={i} type="button" className={`tst-dot${i === page ? ' is-active' : ''}`} aria-label={`Go to page ${i + 1} of ${pages}`} aria-current={i === page} onClick={() => goTo(i)}><span /></button>
              ))}
            </div>
          ) : <p className="tst-count" aria-live="polite">{page + 1} / {pages}</p>}
          <button type="button" className="tst-arrow" aria-label="Next reviews" disabled={page >= pages - 1} onClick={() => goTo(page + 1)}><ChevronRight size={22} aria-hidden="true" /></button>
        </div>
      )}
    </Reveal>
  );
}

export default function Testimonials() {
  const [data, setData] = useState(readCache);
  useEffect(() => {
    let on = true;
    api.publicTestimonials().then((d) => {
      if (!on) return;
      setData(d.section);
      localStorage.setItem(CACHE_KEY, JSON.stringify(d.section));
    }).catch(() => {});
    return () => { on = false; };
  }, []);
  if (!data?.items?.length) return null;

  return (
    <section className="tst" aria-labelledby="tst-title">
      <div className="tst-wrap">
        <Reveal className="tst-head">
          {data.eyebrow && <p className="tst-eyebrow">{data.eyebrow}</p>}
          <h2 id="tst-title" className="tst-title">{data.heading}</h2>
          {data.rating && (
            <p className="tst-badge">
              <strong>{data.rating}</strong>
              <Stars value={Number(data.rating)} />
              {data.review_count && <span>{data.review_count} {data.count_label}</span>}
            </p>
          )}
        </Reveal>
        <Carousel items={data.items} />
      </div>
    </section>
  );
}
