import { useState } from 'react';
import { PageHeader } from '../../components/ui/Field.jsx';
import RealEstateHeroTab from './RealEstateHeroTab.jsx';
import PortfolioTab from './PortfolioTab.jsx';
import ConsultationFormTab from './ConsultationFormTab.jsx';

// Admin > Pages > Real Estate. Each section of the page is a tab on the left (more are added with each section).
const TABS = [{ key: 'hero', label: 'Hero' }, { key: 'portfolio', label: 'Portfolio' }, { key: 'form', label: 'Consultation Form' }];

export default function RealEstateSettings() {
  const [tab, setTab] = useState('hero');
  return (
    <section className="ac-page">
      <PageHeader title="Real Estate page" description="The sections of the Real Estate page. SEO for this page is in SEO Settings." />
      <div className="ac-seo">
        <div className="ac-tabs" role="tablist" aria-orientation="vertical" aria-label="Real Estate page sections">
          {TABS.map((t) => (
            <button key={t.key} type="button" role="tab" id={`re-tab-${t.key}`} aria-selected={tab === t.key} aria-controls={`re-panel-${t.key}`} className={`ac-tab${tab === t.key ? ' is-active' : ''}`} onClick={() => setTab(t.key)}>
              {t.label}
            </button>
          ))}
        </div>
        <div id="re-panel-hero" role="tabpanel" aria-labelledby="re-tab-hero" hidden={tab !== 'hero'} className="hm-panel">
          <RealEstateHeroTab />
        </div>
        <div id="re-panel-portfolio" role="tabpanel" aria-labelledby="re-tab-portfolio" hidden={tab !== 'portfolio'} className="hm-panel">
          <PortfolioTab />
        </div>
        <div id="re-panel-form" role="tabpanel" aria-labelledby="re-tab-form" hidden={tab !== 'form'} className="hm-panel">
          <ConsultationFormTab />
        </div>
      </div>
    </section>
  );
}
