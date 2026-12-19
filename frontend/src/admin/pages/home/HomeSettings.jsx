import { useState } from 'react';
import { PageHeader } from '../../components/ui/Field.jsx';
import HeroTab from './HeroTab.jsx';
import DivisionsTab from './DivisionsTab.jsx';
import DestinationsTab from './DestinationsTab.jsx';
import JobCategoriesTab from './JobCategoriesTab.jsx';
import ContactBannerTab from './ContactBannerTab.jsx';

// Admin > Pages > Home. Each section of the Home page is a tab on the left (more are added with each section).
const TABS = [{ key: 'hero', label: 'Hero' }, { key: 'divisions', label: 'Divisions' }, { key: 'destinations', label: 'Destinations' }, { key: 'jobs', label: 'Job Categories' }, { key: 'banner', label: 'Contact Banner' }];

export default function HomeSettings() {
  const [tab, setTab] = useState('hero');
  return (
    <section className="ac-page">
      <PageHeader title="Home page" description="The sections of the Home page. SEO for this page is in SEO Settings." />
      <div className="ac-seo">
        <div className="ac-tabs" role="tablist" aria-orientation="vertical" aria-label="Home page sections">
          {TABS.map((t) => (
            <button key={t.key} type="button" role="tab" id={`home-tab-${t.key}`} aria-selected={tab === t.key} aria-controls={`home-panel-${t.key}`} className={`ac-tab${tab === t.key ? ' is-active' : ''}`} onClick={() => setTab(t.key)}>
              {t.label}
            </button>
          ))}
        </div>
        <div id="home-panel-hero" role="tabpanel" aria-labelledby="home-tab-hero" hidden={tab !== 'hero'} className="hm-panel">
          <HeroTab />
        </div>
        <div id="home-panel-divisions" role="tabpanel" aria-labelledby="home-tab-divisions" hidden={tab !== 'divisions'} className="hm-panel">
          <DivisionsTab />
        </div>
        <div id="home-panel-destinations" role="tabpanel" aria-labelledby="home-tab-destinations" hidden={tab !== 'destinations'} className="hm-panel">
          <DestinationsTab />
        </div>
        <div id="home-panel-jobs" role="tabpanel" aria-labelledby="home-tab-jobs" hidden={tab !== 'jobs'} className="hm-panel">
          <JobCategoriesTab />
        </div>
        <div id="home-panel-banner" role="tabpanel" aria-labelledby="home-tab-banner" hidden={tab !== 'banner'} className="hm-panel">
          <ContactBannerTab />
        </div>
      </div>
    </section>
  );
}
