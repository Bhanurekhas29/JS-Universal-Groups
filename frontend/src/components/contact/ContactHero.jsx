import { useContactHeroData } from '../../context/useContactHeroData.js';
import { mediaUrl } from '../../config/brand.js';
import './contact.css';

export default function ContactHero() {
  const data = useContactHeroData();
  if (!data || !data.heading) return null;

  return (
    <section className="ch" aria-labelledby="ch-title">
      {data.photo && <img className="ch-bg" src={mediaUrl(data.photo.path)} alt={data.photo.alt || ''} loading="eager" />}
      {data.photo && data.overlay > 0 && <span className="ch-shade" style={{ opacity: data.overlay / 100 }} aria-hidden="true" />}
      <div className="ch-wrap">
        {data.pill && <span className="ch-pill">{data.pill}</span>}
        <h1 id="ch-title" className="ch-title">{data.heading}</h1>
        {data.paragraph && <p className="ch-para">{data.paragraph}</p>}
      </div>
    </section>
  );
}
