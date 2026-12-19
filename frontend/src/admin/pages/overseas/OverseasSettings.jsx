import { useState } from 'react';
import { PageHeader } from '../../components/ui/Field.jsx';
import OverseasHeroTab from './OverseasHeroTab.jsx';
import JobOpportunitiesTab from './JobOpportunitiesTab.jsx';
import SupportProcessTab from './SupportProcessTab.jsx';
import ImportantNoticeTab from './ImportantNoticeTab.jsx';

// Admin > Pages > Overseas Jobs. Each section of the page is a tab on the left (more are added with each section).
const TABS = [{ key: 'hero', label: 'Hero' }, { key: 'opps', label: 'Job Opportunities' }, { key: 'support', label: 'Support Process' }, { key: 'notice', label: 'Important Notice' }];

export default function OverseasSettings() {
  const [tab, setTab] = useState('hero');
  return (
    <section className="ac-page">
      <PageHeader title="Overseas Jobs page" description="The sections of the Overseas Jobs page. SEO for this page is in SEO Settings." />
      <div className="ac-seo">
        <div className="ac-tabs" role="tablist" aria-orientation="vertical" aria-label="Overseas Jobs page sections">
          {TABS.map((t) => (
            <button key={t.key} type="button" role="tab" id={`oj-tab-${t.key}`} aria-selected={tab === t.key} aria-controls={`oj-panel-${t.key}`} className={`ac-tab${tab === t.key ? ' is-active' : ''}`} onClick={() => setTab(t.key)}>
              {t.label}
            </button>
          ))}
        </div>
        <div id="oj-panel-hero" role="tabpanel" aria-labelledby="oj-tab-hero" hidden={tab !== 'hero'} className="hm-panel">
          <OverseasHeroTab />
        </div>
        <div id="oj-panel-opps" role="tabpanel" aria-labelledby="oj-tab-opps" hidden={tab !== 'opps'} className="hm-panel">
          <JobOpportunitiesTab />
        </div>
        <div id="oj-panel-support" role="tabpanel" aria-labelledby="oj-tab-support" hidden={tab !== 'support'} className="hm-panel">
          <SupportProcessTab />
        </div>
        <div id="oj-panel-notice" role="tabpanel" aria-labelledby="oj-tab-notice" hidden={tab !== 'notice'} className="hm-panel">
          <ImportantNoticeTab />
        </div>
      </div>
    </section>
  );
}
