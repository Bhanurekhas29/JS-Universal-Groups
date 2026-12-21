import { useEligibilityData } from '../../context/useOverseasExtra.js';
import { JobIcon } from '../../config/jobIcons.jsx';
import Reveal from '../ui/Reveal.jsx';
import './overseas-extra.css';

// Overseas Jobs: "Who Can Apply". Edited in Admin > Pages > Overseas Jobs > Who Can Apply.
export default function WhoCanApply() {
  const data = useEligibilityData();
  if (!data || !data.heading || data.cards.length === 0) return null;
  return (
    <section className="oe oe--white" aria-labelledby="wca-title">
      <div className="oe-wrap">
        <Reveal variant="zoom" className="oe-head">
          <h2 id="wca-title" className="oe-ribbon">{data.heading}</h2>
          {data.subtitle && <p className="oe-sub">{data.subtitle}</p>}
        </Reveal>
        <ul className="oe-grid">
          {data.cards.map((c, i) => (
            <Reveal as="li" key={`${i}-${c.title}`} delay={i * 130} variant="flip" className="oe-card oe-card--navy">
              <span className="oe-icon"><JobIcon name={c.icon} size={26} /></span>
              <h3 className="oe-name">{c.title}</h3>
              {c.description && <p className="oe-desc">{c.description}</p>}
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
