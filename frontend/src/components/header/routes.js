// Fixed website pages the header links point to (keys match backend/config + header_links.page_key).
export const PAGE_ROUTES = {
  home: '/',
  overseas_jobs: '/overseas-jobs',
  real_estate: '/real-estate',
  about: '/about',
  contact: '/contact',
  visa_immigration: '/visa-immigration',
  renita_realtors: '/renita-realtors',
  charitable_trust: '/charitable-trust',
  privacy_policy: '/privacy-policy',
  terms_of_service: '/terms-of-service',
  disclaimer: '/disclaimer',
};

// Only used if the header content could not be loaded at all (server down, nothing cached).
export const FALLBACK_LINKS = [
  { page_key: 'home', label: 'Home' },
  { page_key: 'overseas_jobs', label: 'Overseas Jobs' },
  { page_key: 'real_estate', label: 'Real Estate' },
  { page_key: 'about', label: 'About' },
  { page_key: 'contact', label: 'Contact' },
];

export const waLink = (digits, message) =>
  `https://wa.me/${digits}${message ? `?text=${encodeURIComponent(message)}` : ''}`;
