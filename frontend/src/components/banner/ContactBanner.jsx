import { Link } from 'react-router-dom';
import { MessageSquareText } from 'lucide-react';
import { useContactBannerData } from '../../context/useContactBannerData.js';
import Reveal from '../ui/Reveal.jsx';
import './banner.css';

// The heading with the admin-chosen words shown in gold.
function Heading({ text, highlight }) {
  const at = highlight ? text.indexOf(highlight) : -1;
  if (at < 0) return text;
  return (<>{text.slice(0, at)}<em>{highlight}</em>{text.slice(at + highlight.length)}</>);
}

export default function ContactBanner() {
  const data = useContactBannerData();
  if (!data || !data.heading) return null;

  return (
    <section className="cb" aria-labelledby="cb-title">
      <Reveal variant="zoom" className="cb-box">
        <div className="cb-text">
          <h2 id="cb-title" className="cb-title"><Heading text={data.heading} highlight={data.highlight} /></h2>
          {data.paragraph && <p className="cb-para">{data.paragraph}</p>}
        </div>
        {data.buttons.length > 0 && (
          <div className="cb-actions">
            {data.buttons.map((b, i) => {
              const inner = (<>{b.kind === 'whatsapp' && <MessageSquareText size={20} aria-hidden="true" className="cb-ico" />}<span>{b.label}</span></>);
              const cls = `cb-btn cb-btn--${b.tone}`;
              return b.external
                ? <a key={i} className={cls} href={b.href} target="_blank" rel="noopener noreferrer">{inner}</a>
                : <Link key={i} className={cls} to={b.href} state={b.href === '/contact' ? { toForm: true } : undefined}>{inner}</Link>;
            })}
          </div>
        )}
      </Reveal>
    </section>
  );
}
