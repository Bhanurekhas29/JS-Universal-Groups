import { Outlet } from 'react-router-dom';
import { BrandProvider } from '../context/BrandContext.jsx';
import { HeaderProvider } from '../context/HeaderContext.jsx';
import { FooterProvider } from '../context/FooterContext.jsx';
import PublicHeader from '../components/header/PublicHeader.jsx';
import PublicFooter from '../components/footer/PublicFooter.jsx';
import LoadingScreen from '../components/ui/LoadingScreen.jsx';
import FloatingIcons from '../components/floating/FloatingIcons.jsx';
import { LegalProvider } from '../context/LegalContext.jsx';
import { CharityProvider } from '../context/CharityContext.jsx';
import SeoManager from '../components/ui/SeoManager.jsx';
import ScrollManager from '../components/ui/ScrollManager.jsx';

// Wraps every public page: sticky header on top, the page, then the footer (pushed to the bottom on short pages).
export default function PublicLayout() {
  return (
    <BrandProvider>
      <LegalProvider>
      <CharityProvider>
      <LoadingScreen />
      <ScrollManager />
      <SeoManager />
      <HeaderProvider>
        <FooterProvider>
          <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            <PublicHeader />
            <div style={{ flex: 1 }}>
              <Outlet />
            </div>
            <PublicFooter />
            <FloatingIcons />
          </div>
        </FooterProvider>
      </HeaderProvider>
      </CharityProvider>
      </LegalProvider>
    </BrandProvider>
  );
}
