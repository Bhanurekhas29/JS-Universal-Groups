import {
  LayoutDashboard, Inbox, Users, Palette, SearchCheck, Mail, House, Plane, Building2,
  Info, Phone, PanelTop, PanelBottom, MessageCircle, Scale, CircleHelp, HeartHandshake, Quote,
} from 'lucide-react';

// The whole admin menu lives here. To add a page to the menu, add ONE entry to menuItems.
// Keys are stable page keys; keep them in sync with backend/config/pages.php.
// The Users section builds its Page access table (View/Add/Edit/Delete) from this same list.

export const menuGroups = {
  main:   { label: null },
  access: { label: 'ACCESS CONTROL', crumb: 'Access Control' }, // Super Admin only
  pages:  { label: 'PAGES', crumb: 'Pages' },
};

// badge: 'enquiries' shows the unread enquiries count next to the item
export const menuItems = [
  { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, route: '/admin/dashboard', group: 'main' },
  { key: 'enquiries', label: 'Enquiries', icon: Inbox, route: '/admin/enquiries', group: 'main', badge: 'enquiries' },

  { key: 'users', label: 'Users', icon: Users, route: '/admin/access-control/users', group: 'access' },
  { key: 'brand', label: 'Brand & Credit', icon: Palette, route: '/admin/access-control/brand', group: 'access' },
  { key: 'seo', label: 'SEO Settings', icon: SearchCheck, route: '/admin/access-control/seo', group: 'access' },
  { key: 'email', label: 'Email Settings', icon: Mail, route: '/admin/access-control/email', group: 'access' },

  { key: 'home', label: 'Home', icon: House, route: '/admin/pages/home', group: 'pages' },
  { key: 'overseas_jobs', label: 'Overseas Jobs', icon: Plane, route: '/admin/pages/overseas-jobs', group: 'pages' },
  { key: 'real_estate', label: 'Real Estate', icon: Building2, route: '/admin/pages/real-estate', group: 'pages' },
  { key: 'about', label: 'About', icon: Info, route: '/admin/pages/about', group: 'pages' },
  { key: 'charitable_popup', label: 'Charitable Trust Popup', icon: HeartHandshake, Quote, route: '/admin/pages/charitable-trust-popup', group: 'pages' },
  { key: 'contact', label: 'Contact', icon: Phone, route: '/admin/pages/contact', group: 'pages' },
  { key: 'header', label: 'Header', icon: PanelTop, route: '/admin/pages/header', group: 'pages' },
  { key: 'footer', label: 'Footer', icon: PanelBottom, route: '/admin/pages/footer', group: 'pages' },
  { key: 'floating_icons', label: 'Floating Icons', icon: MessageCircle, route: '/admin/pages/floating-icons', group: 'pages' },
  { key: 'legal_pages', label: 'Legal Pages', icon: Scale, route: '/admin/pages/legal-pages', group: 'pages' },
  { key: 'faqs', label: 'FAQs', icon: CircleHelp, route: '/admin/pages/faqs', group: 'pages' },
  { key: 'testimonials', label: 'Testimonials', icon: Quote, route: '/admin/pages/testimonials', group: 'pages' },
];

// Which Page access actions apply to each page (keep in sync with backend/config/pages.php).
// Pages not listed here offer all four. Enquiries "Delete" archives (soft delete). Header is one settings form (View and Edit).
export const ALL_ACTIONS = ['view', 'add', 'edit', 'delete'];
const actionOverrides = { enquiries: ['view', 'edit', 'delete'], header: ['view', 'edit'], footer: ['view', 'edit'], home: ['view', 'edit'], overseas_jobs: ['view', 'edit'], real_estate: ['view', 'edit'], about: ['view', 'edit'], charitable_popup: ['view', 'edit'], contact: ['view', 'edit'] };
export const actionsFor = (item) => actionOverrides[item.key] || ALL_ACTIONS;

// Pages that appear in the Users > Page access table (Dashboard is always view-only, Access Control is Super Admin only)
export const permissionItems = menuItems.filter((i) => i.group !== 'access' && i.key !== 'dashboard');

// Pages that get a tab in SEO Settings (keep in sync with backend/config/pages.php)
export const seoItems = menuItems.filter((i) => ['home', 'overseas_jobs', 'real_estate', 'about', 'contact'].includes(i.key));

// Find the menu entry for a URL (also matches sub-pages such as /admin/enquiries/5)
export function findItemByPath(pathname) {
  const clean = pathname.replace(/\/+$/, '');
  return menuItems.find((i) => clean === i.route || clean.startsWith(`${i.route}/`)) || null;
}
