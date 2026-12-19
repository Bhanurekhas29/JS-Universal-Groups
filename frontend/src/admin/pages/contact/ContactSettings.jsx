import { useState } from 'react';
import { PageHeader } from '../../components/ui/Field.jsx';
import ContactHeroTab from './ContactHeroTab.jsx';
import ContactInquiryTab from './ContactInquiryTab.jsx';

// Admin > Pages > Contact. Each section of the page is a tab on the left (more are added with each section).
const TABS = [{ key: 'hero', label: 'Hero' }, { key: 'enquiry', label: 'Enquiry' }];

export default function ContactSettings() {
  const [tab, setTab] = useState('hero');
  return (
    <section className="ac-page">
      <PageHeader title="Contact page" description="The sections of the Contact page. SEO for this page is in SEO Settings." />
      <div className="ac-seo">
        <div className="ac-tabs" role="tablist" aria-orientation="vertical" aria-label="Contact page sections">
          {TABS.map((t) => (
            <button key={t.key} type="button" role="tab" id={`ct-tab-${t.key}`} aria-selected={tab === t.key} aria-controls={`ct-panel-${t.key}`} className={`ac-tab${tab === t.key ? ' is-active' : ''}`} onClick={() => setTab(t.key)}>
              {t.label}
            </button>
          ))}
        </div>
        <div id="ct-panel-hero" role="tabpanel" aria-labelledby="ct-tab-hero" hidden={tab !== 'hero'} className="hm-panel">
          <ContactHeroTab />
        </div>
        <div id="ct-panel-enquiry" role="tabpanel" aria-labelledby="ct-tab-enquiry" hidden={tab !== 'enquiry'} className="hm-panel">
          <ContactInquiryTab />
        </div>
      </div>
    </section>
  );
}
