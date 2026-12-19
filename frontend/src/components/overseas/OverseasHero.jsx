import { MessageSquareText } from 'lucide-react';
import { useOverseasHeroData } from '../../context/useOverseasHeroData.js';
import { mediaUrl } from '../../config/brand.js';
import './overseas.css';

export default function OverseasHero() {
  const data = useOverseasHeroData();
  if (!data || !data.heading) return null;

  return (
    <section className="oh" aria-labelledby="oh-title">
      <div className="oh-wrap">
        <div className="oh-text">
          {data.pill && <span className="oh-pill">{data.pill}</span>}
          <h1 id="oh-title" className="oh-title">{data.heading}</h1>
          {data.paragraph && <p className="oh-para">{data.paragraph}</p>}
          {data.buttons.length > 0 && (
            <div className="oh-actions">
              {data.buttons.map((b, i) => (
                <a key={i} className={`oh-btn oh-btn--${b.tone}`} href={b.href} target="_blank" rel="noopener noreferrer">
                  <MessageSquareText size={20} aria-hidden="true" className="oh-ico" /><span>{b.label}</span>
                </a>
              ))}
            </div>
          )}
        </div>
        {data.images.length > 0 && (
          <div className="oh-photos">
            {data.images.map((im, i) => (
              <figure key={i} className="oh-photo"><img src={mediaUrl(im.path)} alt={im.alt || ''} loading="eager" /></figure>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
