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
        <Reveal as="ul" className="oe-grid oe-grid--seq">
          {data.cards.map((c, i) => (
            <li key={`${i}-${c.title}`} className="oe-card oe-card--navy" style={{ '--i': i }}>
              <span className="oe-icon"><JobIcon name={c.icon} size={26} /></span>
              <h3 className="oe-name">{c.title}</h3>
              {c.description && <p className="oe-desc">{c.description}</p>}
            </li>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
