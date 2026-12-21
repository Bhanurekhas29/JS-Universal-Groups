import { Check, ShieldCheck } from 'lucide-react';
import { usePermitData } from '../../context/useOverseasExtra.js';
import Reveal from '../ui/Reveal.jsx';
import './overseas-extra.css';

// Overseas Jobs: "European Work Permit Support". Edited in Admin > Pages > Overseas Jobs > Work Permit Support.
export default function WorkPermitSupport() {
  const data = usePermitData();
  if (!data || !data.heading) return null;
  const lists = [
    { key: 'help', title: data.help_title, items: data.help, Icon: Check, cls: 'oe-list--help', variant: 'left' },
    { key: 'decide', title: data.decide_title, items: data.decide, Icon: ShieldCheck, cls: 'oe-list--decide', variant: 'right' },
  ].filter((l) => l.items.length > 0);
  return (
    <section className="oe oe--white" aria-labelledby="wps-title">
      <div className="oe-wrap">
        <Reveal variant="zoom" className="oe-head">
          <h2 id="wps-title" className="oe-ribbon">{data.heading}</h2>
          {data.intro && <p className="oe-sub">{data.intro}</p>}
        </Reveal>
        {lists.length > 0 && (
          <Reveal className="oe-lists oe-lists--seq">
            {lists.map((l, n) => (
              <div key={l.key} className={`oe-list oe-list--navy ${l.cls}`} style={{ '--c': n }}>
                {l.title && <h3 className="oe-list-title">{l.title}</h3>}
                <ul>
                  {l.items.map((t, i) => (
                    <li key={i} style={{ '--i': i }}><span className="oe-tick"><l.Icon size={16} aria-hidden="true" /></span><span>{t}</span></li>
                  ))}
                </ul>
              </div>
            ))}
          </Reveal>
        )}
        {data.footnote && <Reveal className="oe-foot" delay={150}><p>{data.footnote}</p></Reveal>}
      </div>
    </section>
  );
}
