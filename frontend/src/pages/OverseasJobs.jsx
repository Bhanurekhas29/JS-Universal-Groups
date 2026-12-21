import OverseasHero from '../components/overseas/OverseasHero.jsx';
import JobOpportunities from '../components/opportunities/JobOpportunities.jsx';
import WhoCanApply from '../components/overseas-extra/WhoCanApply.jsx';
import WorkPermitSupport from '../components/overseas-extra/WorkPermitSupport.jsx';
import SupportProcess from '../components/support/SupportProcess.jsx';
import FaqSection from '../components/faq/FaqSection.jsx';

// Overseas Jobs page. Sections are added one by one; each one is edited in Admin > Pages > Overseas Jobs.
export default function OverseasJobs() {
  return (
    <>
      <OverseasHero />
      <JobOpportunities />
      <WhoCanApply />
      <SupportProcess />
      <WorkPermitSupport />
      <FaqSection page="overseas_jobs" />
    </>
  );
}
