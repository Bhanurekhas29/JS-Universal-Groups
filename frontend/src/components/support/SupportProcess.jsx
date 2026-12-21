import { useRef, useState } from 'react';
import { ChevronDown, Info } from 'lucide-react';
import { useSupportStepsData } from '../../context/useSupportStepsData.js';
import { JobIcon } from '../../config/jobIcons.jsx';
import { mediaUrl } from '../../config/brand.js';
import Reveal from '../ui/Reveal.jsx';
import './support.css';

export default function SupportProcess() {
  const data = useSupportStepsData();
  const [shown, setShown] = useState(0);
  const sectionRef = useRef(null);
  if (!data || (!data.heading && data.steps.length === 0)) return null;

  const step = data.initial_count || 4;
  const visibleCount = Math.max(step, shown);
  const expanded = visibleCount >= data.steps.length;
  const onToggle = () => {
    if (expanded) {
      setShown(step);
      sectionRef.current?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    } else {
      setShown(visibleCount + step);
    }
  };

  return (
    <section className={`sp${data.bg_image ? ' sp--photo' : ''}`} ref={sectionRef} aria-labelledby="sp-title">
      {data.bg_image && <div className="sp-bg" style={{ backgroundImage: `url("${mediaUrl(data.bg_image)}")` }} aria-hidden="true" />}
      <div className="sp-wrap">
        <Reveal className="sp-head">
          <h2 id="sp-title" className="sp-title">{data.heading}</h2>
          {data.subtitle && <p className="sp-sub">{data.subtitle}</p>}
        </Reveal>

        {data.steps.length > 0 && (
          <Reveal as="ul" className="sp-grid seq">
            {data.steps.slice(0, visibleCount).map((c, i) => (
              <li key={`${i}-${c.title}`} className="sp-card" style={{ '--i': i % 4 }}>
                <span className="sp-icon"><JobIcon name={c.icon} size={24} /></span>
                <h3 className="sp-name">{c.title}</h3>
                {c.description && <p className="sp-desc">{c.description}</p>}
              </li>
            ))}
          </Reveal>
        )}

        {data.steps.length > step && (
          <div className="sp-more">
            <button type="button" className="sp-morebtn" onClick={onToggle} aria-expanded={expanded}>
              {expanded ? data.less_label : data.more_label}
              <ChevronDown size={18} aria-hidden="true" className={expanded ? 'is-up' : ''} />
            </button>
          </div>
        )}

        {data.notice_text && (
          <Reveal className="sp-notice" delay={120} role="note">
            <Info size={20} aria-hidden="true" className="sp-notice-icon" />
            <p>{data.notice_label && <strong>{data.notice_label} </strong>}{data.notice_text}</p>
          </Reveal>
        )}
      </div>
    </section>
  );
}
