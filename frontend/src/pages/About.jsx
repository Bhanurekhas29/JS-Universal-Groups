import AboutHero from '../components/about/AboutHero.jsx';
import AboutEcosystem from '../components/about/AboutEcosystem.jsx';
import AboutDesks from '../components/about/AboutDesks.jsx';
import { AboutOverview, AboutStand, AboutTrust, AboutConnect } from '../components/about/AboutExtras.jsx';
import FaqSection from '../components/faq/FaqSection.jsx';

// About page. Sections are added one by one; each one is edited in Admin > Pages > About.
export default function About() {
  return (
    <>
      <AboutHero />
      <AboutOverview />
      <AboutEcosystem />
      <AboutDesks />
      <AboutStand />
      <AboutTrust />
      <FaqSection page="about" />
      <AboutConnect />
    </>
  );
}
