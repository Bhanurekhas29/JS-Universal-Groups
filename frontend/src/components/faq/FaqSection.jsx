import { useEffect, useRef, useState } from 'react';
import { Plus, ChevronDown } from 'lucide-react';
import { useFaqData } from '../../context/useFaqData.js';
import Reveal from '../ui/Reveal.jsx';
import './faq.css';

// FAQ section for any page: <FaqSection page="home" />. Content is edited in Admin > Pages > FAQs.
// Also adds FAQ structured data (JSON-LD) so search engines and AI tools can read each question and answer.
export default function FaqSection({ page }) {
  const data = useFaqData(page);
  const [open, setOpen] = useState(() => new Set());
  const [shown, setShown] = useState(0);
  const ref = useRef(null);
  const items = data?.items || [];

  useEffect(() => {
    if (!items.length) return undefined;
    const tag = document.createElement('script');
    tag.type = 'application/ld+json';
    tag.dataset.faq = page;
    tag.text = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: items.map((i) => ({ '@type': 'Question', name: i.question, acceptedAnswer: { '@type': 'Answer', text: i.answer } })),
    });
    document.head.appendChild(tag);
    return () => tag.remove();
  }, [items, page]);

  if (!data || items.length === 0) return null;

  const step = data.initial_count || 10;
  const total = items.length;
  const count = Math.max(step, shown);
  const expanded = count >= total;
  const toggle = (i) => setOpen((s) => { const n = new Set(s); if (n.has(i)) n.delete(i); else n.add(i); return n; });
  const onMore = () => {
    if (expanded) {
      setShown(step);
      ref.current?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    } else {
      setShown(count + step);
    }
  };

  return (
    <section className="fq" ref={ref} aria-labelledby={`fq-title-${page}`}>
      <div className="fq-wrap">
        <Reveal variant="zoom" className="fq-head">
          <h2 id={`fq-title-${page}`} className="fq-title">{data.heading}</h2>
        </Reveal>
        <ul className="fq-list">
          {items.slice(0, count).map((it, i) => {
            const isOpen = open.has(i);
            return (
              <Reveal as="li" key={i} delay={(i % 5) * 70} className={`fq-item${isOpen ? ' is-open' : ''}`}>
                <h3 className="fq-q">
                  <button type="button" className="fq-btn" aria-expanded={isOpen} aria-controls={`fq-${page}-${i}`} id={`fq-${page}-q${i}`} onClick={() => toggle(i)}>
                    <span className="fq-num" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                    <span className="fq-text">{it.question}</span>
                    <Plus size={22} aria-hidden="true" className="fq-plus" />
                  </button>
                </h3>
                <div className="fq-panel" id={`fq-${page}-${i}`} role="region" aria-labelledby={`fq-${page}-q${i}`}>
                  <div className="fq-panel-in"><div className="fq-answer">{it.answer}</div></div>
                </div>
              </Reveal>
            );
          })}
        </ul>
        {total > step && (
          <div className="fq-more">
            <button type="button" className="fq-morebtn" onClick={onMore} aria-expanded={expanded}>
              {expanded ? data.less_label : data.more_label}
              <ChevronDown size={18} aria-hidden="true" className={expanded ? 'is-up' : ''} />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
