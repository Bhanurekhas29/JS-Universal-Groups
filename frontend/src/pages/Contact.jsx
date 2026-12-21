import ContactHero from '../components/contact/ContactHero.jsx';
import ContactInquiry from '../components/contact/ContactInquiry.jsx';
import FaqSection from '../components/faq/FaqSection.jsx';

// Contact page. Sections are added one by one; each one is edited in Admin > Pages > Contact.
export default function Contact() {
  return (
    <>
      <ContactHero />
      <ContactInquiry />
      <FaqSection page="contact" />
    </>
  );
}
