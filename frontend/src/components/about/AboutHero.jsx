import { useAboutHeroData } from '../../context/useAboutHeroData.js';
import { mediaUrl } from '../../config/brand.js';
import './about.css';

export default function AboutHero() {
  const data = useAboutHeroData();
  if (!data || !data.heading) return null;

  return (
    <section className="ah" aria-labelledby="ah-title">
      <div className="ah-wrap">
        <div className="ah-text">
          {data.pill && <span className="ah-pill">{data.pill}</span>}
          <h1 id="ah-title" className="ah-title">{data.heading}</h1>
          {data.paragraph && <p className="ah-para">{data.paragraph}</p>}
        </div>
        {data.photo && <figure className="ah-photo"><img src={mediaUrl(data.photo.path)} alt={data.photo.alt || ''} loading="eager" /></figure>}
      </div>
    </section>
  );
}
