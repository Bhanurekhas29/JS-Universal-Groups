import { useState } from 'react';
import { PageHeader } from '../../components/ui/Field.jsx';
import AboutHeroTab from './AboutHeroTab.jsx';
import AboutDesksTab from './AboutDesksTab.jsx';
import { OverviewTab, StandTab, TrustTab, ConnectTab } from './AboutSectionTabs.jsx';
import AboutEcoTab from './AboutEcoTab.jsx';

// Admin > Pages > About. Each section of the page is a tab on the left (more are added with each section).
const TABS = [{ key: 'hero', label: 'Hero' }, { key: 'overview', label: 'Company Overview' }, { key: 'eco', label: 'Ecosystem' }, { key: 'desks', label: 'Desks' }, { key: 'stand', label: 'What We Stand For' }, { key: 'trust', label: 'Charitable Trust' }, { key: 'connect', label: 'Connect Banner' }];

export default function AboutSettings() {
  const [tab, setTab] = useState('hero');
  return (
    <section className="ac-page">
      <PageHeader title="About page" description="The sections of the About page. SEO for this page is in SEO Settings." />
      <div className="ac-seo">
        <div className="ac-tabs" role="tablist" aria-orientation="vertical" aria-label="About page sections">
          {TABS.map((t) => (
            <button key={t.key} type="button" role="tab" id={`ab-tab-${t.key}`} aria-selected={tab === t.key} aria-controls={`ab-panel-${t.key}`} className={`ac-tab${tab === t.key ? ' is-active' : ''}`} onClick={() => setTab(t.key)}>
              {t.label}
            </button>
          ))}
        </div>
        <div id="ab-panel-hero" role="tabpanel" aria-labelledby="ab-tab-hero" hidden={tab !== 'hero'} className="hm-panel">
          <AboutHeroTab />
        </div>
        <div id="ab-panel-overview" role="tabpanel" aria-labelledby="ab-tab-overview" hidden={tab !== 'overview'} className="hm-panel">
          <OverviewTab />
        </div>
        <div id="ab-panel-eco" role="tabpanel" aria-labelledby="ab-tab-eco" hidden={tab !== 'eco'} className="hm-panel">
          <AboutEcoTab />
        </div>
        <div id="ab-panel-desks" role="tabpanel" aria-labelledby="ab-tab-desks" hidden={tab !== 'desks'} className="hm-panel">
          <AboutDesksTab />
        </div>
        <div id="ab-panel-stand" role="tabpanel" aria-labelledby="ab-tab-stand" hidden={tab !== 'stand'} className="hm-panel">
          <StandTab />
        </div>
        <div id="ab-panel-trust" role="tabpanel" aria-labelledby="ab-tab-trust" hidden={tab !== 'trust'} className="hm-panel">
          <TrustTab />
        </div>
        <div id="ab-panel-connect" role="tabpanel" aria-labelledby="ab-tab-connect" hidden={tab !== 'connect'} className="hm-panel">
          <ConnectTab />
        </div>
      </div>
    </section>
  );
}
