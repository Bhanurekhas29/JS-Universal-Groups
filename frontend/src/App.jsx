import { Routes, Route, Navigate } from 'react-router-dom';
import PublicLayout from './layouts/PublicLayout.jsx';
import Home from './pages/Home.jsx';
import OverseasJobs from './pages/OverseasJobs.jsx';
import About from './pages/About.jsx';
import Contact from './pages/Contact.jsx';
import RealEstate from './pages/RealEstate.jsx';
import PublicPlaceholder from './pages/PublicPlaceholder.jsx';
import LegalRoute from './pages/LegalRoute.jsx';
import CharityRoute from './pages/CharityRoute.jsx';
import NotFound from './pages/NotFound.jsx';
import adminRoutes from './admin/routes.jsx';

export default function App() {
  return (
    <Routes>
      {/* Public site */}
      <Route path="/" element={<PublicLayout />}>
        <Route index element={<Home />} />
        <Route path="overseas-jobs" element={<OverseasJobs />} />
        <Route path="real-estate" element={<RealEstate />} />
        <Route path="about" element={<About />} />
        <Route path="contact" element={<Contact />} />
        <Route path="visa-immigration" element={<PublicPlaceholder />} />
        <Route path="renita-realtors" element={<Navigate to="/real-estate" replace />} />
        <Route path="charitable-trust" element={<CharityRoute />} />
        <Route path="privacy-policy" element={<LegalRoute slug="privacy-policy" />} />
        <Route path="terms-of-service" element={<LegalRoute slug="terms-of-service" />} />
        <Route path="disclaimer" element={<LegalRoute slug="disclaimer" />} />
        <Route path="*" element={<NotFound />} />
      </Route>

      {/* Admin panel (frontend/src/admin) */}
      {adminRoutes}
    </Routes>
  );
}
