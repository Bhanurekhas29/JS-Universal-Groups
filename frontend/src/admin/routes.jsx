import { Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './AuthContext.jsx';
import AdminLayout from './layouts/AdminLayout.jsx';
import AdminShell from './layouts/AdminShell.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import RequireAccess from './components/RequireAccess.jsx';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import PagePlaceholder from './pages/PagePlaceholder.jsx';
import Users from './pages/access/Users.jsx';
import BrandCredit from './pages/access/BrandCredit.jsx';
import SeoSettings from './pages/access/SeoSettings.jsx';
import EmailSettings from './pages/access/EmailSettings.jsx';
import Enquiries from './pages/enquiries/Enquiries.jsx';
import HeaderSettings from './pages/header/HeaderSettings.jsx';
import FooterSettings from './pages/footer/FooterSettings.jsx';
import HomeSettings from './pages/home/HomeSettings.jsx';
import OverseasSettings from './pages/overseas/OverseasSettings.jsx';
import RealEstateSettings from './pages/realestate/RealEstateSettings.jsx';
import AboutSettings from './pages/about/AboutSettings.jsx';
import ContactSettings from './pages/contact/ContactSettings.jsx';
import Faqs from './pages/faqs/Faqs.jsx';
import TestimonialsAdmin from './pages/testimonials/TestimonialsAdmin.jsx';
import CharityPopupSettings from './pages/charity/CharityPopupSettings.jsx';
import LegalPages from './pages/legal/LegalPages.jsx';
import FloatingIcons from './pages/floating/FloatingIcons.jsx';
import { menuItems } from './config/menu.js';

// Pages that already have real content. Everything else shows the placeholder (title only).
const pageComponents = { dashboard: Dashboard, enquiries: Enquiries, header: HeaderSettings, footer: FooterSettings, home: HomeSettings, overseas_jobs: OverseasSettings, real_estate: RealEstateSettings, about: AboutSettings, charitable_popup: CharityPopupSettings, contact: ContactSettings, floating_icons: FloatingIcons, legal_pages: LegalPages, faqs: Faqs, testimonials: TestimonialsAdmin, users: Users, brand: BrandCredit, seo: SeoSettings, email: EmailSettings };

// Admin route group: /admin/login (open); every menu page is generated from config/menu.js
const adminRoutes = (
  <Route path="/admin" element={<AuthProvider><AdminLayout /></AuthProvider>}>
    <Route index element={<Navigate to="dashboard" replace />} />
    <Route path="login" element={<Login />} />
    <Route element={<ProtectedRoute />}>
      <Route element={<AdminShell />}>
        {menuItems.map((item) => {
          const Page = pageComponents[item.key] || PagePlaceholder;
          return (
            <Route
              key={item.key}
              path={`${item.route.replace('/admin/', '')}/*`}
              element={<RequireAccess item={item}><Page /></RequireAccess>}
            />
          );
        })}
        <Route path="*" element={<PagePlaceholder />} />
      </Route>
    </Route>
  </Route>
);

export default adminRoutes;
