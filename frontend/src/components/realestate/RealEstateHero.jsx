import { Link, useNavigate } from 'react-router-dom';
import { ArrowDown, MessageSquareText } from 'lucide-react';
import { useRealEstateHeroData } from '../../context/useRealEstateHeroData.js';
import { mediaUrl } from '../../config/brand.js';
import './realestate.css';

export default function RealEstateHero() {
  const data = useRealEstateHeroData();
  const navigate = useNavigate();
  if (!data || !data.heading) return null;

  // Scrolls to the enquiry form of this page once that section exists; until then the Contact page opens.
  const onConsult = (e) => {
    e.preventDefault();
    const form = document.getElementById('re-enquiry');
    if (form) form.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    else navigate('/contact');
  };

  return (
    <section className="rh" aria-labelledby="rh-title">
      <div className="rh-wrap">
        <div className="rh-text">
          {(data.badge || data.eyebrow || data.brand_name || data.tagline) && (
            <div className="rh-brand">
              {data.badge && <img className="rh-badge" src={mediaUrl(data.badge.path)} alt={data.badge.alt || ''} />}
              <div className="rh-brand-lines">
                {data.eyebrow && <p className="rh-eyebrow">{data.eyebrow}</p>}
                {data.brand_name && <p className="rh-name">{data.brand_name}</p>}
                {data.tagline && <p className="rh-tagline">{data.tagline}</p>}
              </div>
            </div>
          )}
          <h1 id="rh-title" className="rh-title">{data.heading}</h1>
          {data.paragraph && <p className="rh-para">{data.paragraph}</p>}
          {(data.consult || data.wa) && (
            <div className="rh-actions">
              {data.consult && (
                <Link className="rh-btn rh-btn--gold" to="/contact" onClick={onConsult}>
                  <span>{data.consult.label}</span><ArrowDown size={18} aria-hidden="true" className="rh-ico rh-ico--arrow" />
                </Link>
              )}
              {data.wa && (
                <a className="rh-btn rh-btn--teal" href={data.wa.href} target="_blank" rel="noopener noreferrer">
                  <MessageSquareText size={20} aria-hidden="true" className="rh-ico" /><span>{data.wa.label}</span>
                </a>
              )}
            </div>
          )}
        </div>
        {data.photo && (
          <figure className="rh-photo"><img src={mediaUrl(data.photo.path)} alt={data.photo.alt || ''} loading="eager" /></figure>
        )}
      </div>
    </section>
  );
}
