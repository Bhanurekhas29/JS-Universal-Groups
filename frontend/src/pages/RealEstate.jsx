import RealEstateHero from '../components/realestate/RealEstateHero.jsx';
import RealEstatePortfolio from '../components/realestate/RealEstatePortfolio.jsx';
import RealEstateForm from '../components/realestate/RealEstateForm.jsx';

// Real Estate page. Sections are added one by one; each one is edited in Admin > Pages > Real Estate.
export default function RealEstate() {
  return (
    <>
      <RealEstateHero />
      <RealEstatePortfolio />
      <RealEstateForm />
    </>
  );
}
