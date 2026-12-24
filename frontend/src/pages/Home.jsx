import './home-motion.css';
import Hero from '../components/hero/Hero.jsx';
import Divisions from '../components/divisions/Divisions.jsx';
import TargetDestinations from '../components/destinations/TargetDestinations.jsx';
import JobCategories from '../components/jobs/JobCategories.jsx';
import FaqSection from '../components/faq/FaqSection.jsx';
import Testimonials from '../components/testimonials/Testimonials.jsx';
import ContactBanner from '../components/banner/ContactBanner.jsx';

// Home page. Sections are added one by one; each one is edited in Admin > Pages > Home.
export default function Home() {
  return (
    <>
      <Hero />
      <Divisions />
      <TargetDestinations />
      <JobCategories />
      <Testimonials />
      <FaqSection page="home" />
      <ContactBanner />
    </>
  );
}
