import { API_BASE_URL } from '../config/brand.js';

// JSON body (object) or multipart (FormData). Errors carry .status and, for validation, .errors {field: message}.
async function request(path, { method = 'GET', body, signal } = {}) {
  const isForm = typeof FormData !== 'undefined' && body instanceof FormData;
  const res = await fetch(`${API_BASE_URL}${path}`, {
    method,
    credentials: 'include',
    signal,
    headers: body && !isForm ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? (isForm ? body : JSON.stringify(body)) : undefined,
  });
  let data = null;
  try {
    data = await res.json();
  } catch {
    /* non-JSON response */
  }
  if (!res.ok) {
    const err = new Error((data && data.message) || 'Request failed');
    err.status = res.status;
    err.errors = (data && data.errors) || null;
    throw err;
  }
  return data;
}

const post = (path, body = {}) => request(path, { method: 'POST', body });

export const api = {
  login: (username, password) => post('/auth/login.php', { username, password }),
  forgotPassword: (email) => post('/auth/forgot-password.php', { email }),
  search: (q, signal) => request(`/search.php?q=${encodeURIComponent(q)}`, { signal }),
  notifications: () => request('/notifications/enquiries.php'),
  markRead: (payload) => post('/notifications/mark-read.php', payload),
  changePassword: (current_password, new_password, confirm_password) =>
    post('/auth/change-password.php', { current_password, new_password, confirm_password }),
  logout: () => post('/auth/logout.php'),
  me: () => request('/auth/me.php'),

  // Public (no login)
  publicBrand: () => request('/public/brand.php'),
  publicHeader: () => request('/public/header.php'),
  publicFooter: () => request('/public/footer.php'),
  publicFaqs: (page) => request(`/public/faqs.php?page=${encodeURIComponent(page)}`),
  publicSeo: () => request('/public/seo.php'),
  publicLegalPages: () => request('/public/legal-pages.php'),
  publicFloatingIcons: () => request('/public/floating-icons.php'),

  // Enquiries
  enquiries: (params) => request(`/enquiries/list.php?${new URLSearchParams(params)}`),
  enquiry: (id, markRead) => request(`/enquiries/get.php?id=${id}${markRead ? '&mark_read=1' : ''}`),
  updateEnquiry: (id, action) => post('/enquiries/update.php', { id, action }),
  // Excel file of the enquiries matching the filters. Resolves { blob, filename }.
  exportEnquiries: async (params) => {
    const res = await fetch(`${API_BASE_URL}/enquiries/export.php?${new URLSearchParams(params)}`, { credentials: 'include' });
    if (!res.ok) {
      let message = 'Export failed';
      try { message = (await res.json()).message || message; } catch { /* not JSON */ }
      throw new Error(message);
    }
    const match = /filename="([^"]+)"/.exec(res.headers.get('Content-Disposition') || '');
    return { blob: await res.blob(), filename: match ? match[1] : 'enquiries.xlsx' };
  },

  // Header
  header: () => request('/header/get.php'),
  saveHeader: (payload) => post('/header/save.php', payload),

  // Home page hero
  hero: () => request('/home/hero-get.php'),
  saveHero: (formData) => request('/home/hero-save.php', { method: 'POST', body: formData }),
  publicHero: () => request('/public/hero.php'),
  divisions: () => request('/home/divisions-get.php'),
  saveDivisions: (formData) => request('/home/divisions-save.php', { method: 'POST', body: formData }),
  publicDivisions: () => request('/public/divisions.php'),
  targetDestinations: () => request('/home/destinations-get.php'),
  saveTargetDestinations: (payload) => post('/home/destinations-save.php', payload),
  jobCategories: () => request('/home/jobs-get.php'),
  saveJobCategories: (formData) => request('/home/jobs-save.php', { method: 'POST', body: formData }),
  publicJobCategories: () => request('/public/job-categories.php'),
  contactBanner: () => request('/home/banner-get.php'),
  saveContactBanner: (payload) => post('/home/banner-save.php', payload),
  publicContactBanner: () => request('/public/contact-banner.php'),
  overseasHero: () => request('/overseas/hero-get.php'),
  saveOverseasHero: (formData) => request('/overseas/hero-save.php', { method: 'POST', body: formData }),
  publicOverseasHero: () => request('/public/overseas-hero.php'),
  realEstateHero: () => request('/realestate/hero-get.php'),
  saveRealEstateHero: (formData) => request('/realestate/hero-save.php', { method: 'POST', body: formData }),
  publicRealEstateHero: () => request('/public/realestate-hero.php'),
  aboutHero: () => request('/about/hero-get.php'),
  saveAboutHero: (formData) => request('/about/hero-save.php', { method: 'POST', body: formData }),
  publicAboutHero: () => request('/public/about-hero.php'),
  contactHero: () => request('/contact/hero-get.php'),
  saveContactHero: (formData) => request('/contact/hero-save.php', { method: 'POST', body: formData }),
  publicContactHero: () => request('/public/contact-hero.php'),
  contactInquiry: () => request('/contact/inquiry-get.php'),
  saveContactInquiry: (formData) => request('/contact/inquiry-save.php', { method: 'POST', body: formData }),
  publicContactInquiry: () => request('/public/contact-inquiry.php'),
  sendContactEnquiry: (payload) => post('/public/contact-enquiry.php', payload),
  aboutDesks: () => request('/about/desks-get.php'),
  saveAboutDesks: (payload) => post('/about/desks-save.php', payload),
  publicAboutDesks: () => request('/public/about-desks.php'),
  aboutEco: () => request('/about/eco-get.php'),
  saveAboutEco: (payload) => post('/about/eco-save.php', payload),
  publicAboutEco: () => request('/public/about-ecosystem.php'),
  realEstateForm: () => request('/realestate/form-get.php'),
  saveRealEstateForm: (payload) => post('/realestate/form-save.php', payload),
  publicRealEstateForm: () => request('/public/realestate-form.php'),
  rePortfolio: () => request('/realestate/portfolio-get.php'),
  saveRePortfolio: (formData) => request('/realestate/portfolio-save.php', { method: 'POST', body: formData }),
  publicRePortfolio: () => request('/public/realestate-portfolio.php'),
  sendRealEstateEnquiry: (payload) => post('/public/realestate-enquiry.php', payload),
  jobOpps: () => request('/overseas/opps-get.php'),
  saveJobOpps: (formData) => request('/overseas/opps-save.php', { method: 'POST', body: formData }),
  publicJobOpps: () => request('/public/job-opportunities.php'),
  supportSteps: () => request('/overseas/support-get.php'),
  saveSupportSteps: (formData) => request('/overseas/support-save.php', { method: 'POST', body: formData }),
  eligibility: () => request('/overseas/eligibility-get.php'),
  saveEligibility: (payload) => post('/overseas/eligibility-save.php', payload),
  permit: () => request('/overseas/permit-get.php'),
  savePermit: (payload) => post('/overseas/permit-save.php', payload),
  publicEligibility: () => request('/public/eligibility.php'),
  publicPermit: () => request('/public/permit.php'),
  aboutSections: () => request('/about/sections-get.php'),
  saveAboutSection: (formData) => request('/about/sections-save.php', { method: 'POST', body: formData }),
  publicAboutSections: () => request('/public/about-sections.php'),
  charityPopup: () => request('/charity/get.php'),
  saveCharityPopup: (formData) => request('/charity/save.php', { method: 'POST', body: formData }),
  publicCharityPopup: () => request('/public/charity-popup.php'),
  testimonials: () => request('/testimonials/get.php'),
  saveTestimonialSettings: (payload) => post('/testimonials/settings.php', payload),
  saveTestimonial: (formData) => request('/testimonials/save.php', { method: 'POST', body: formData }),
  deleteTestimonial: (id) => post('/testimonials/delete.php', { id }),
  moveTestimonial: (id, dir) => post('/testimonials/move.php', { id, dir }),
  publicTestimonials: () => request('/public/testimonials.php'),
  publicSupportSteps: () => request('/public/support-steps.php'),
  publicTargetDestinations: () => request('/public/target-destinations.php'),

  // Footer
  dashboard: () => request('/dashboard/summary.php'),
  footer: () => request('/footer/get.php'),
  saveFooter: (payload) => post('/footer/save.php', payload),

  // FAQs
  faqs: () => request('/faqs/get.php'),
  saveFaqs: (payload) => post('/faqs/save.php', payload),

  // Legal pages
  legalPages: () => request('/legal/get.php'),
  saveLegalPages: (payload) => post('/legal/save.php', payload),

  // Floating icons
  floatingIcons: () => request('/floating/get.php'),
  saveFloatingIcons: (payload) => post('/floating/save.php', payload),

  // Users (Super Admin)
  users: (params) => request(`/users/list.php?${new URLSearchParams(params)}`),
  user: (id) => request(`/users/get.php?id=${id}`),
  checkUser: (field, value, id) => request(`/users/check.php?${new URLSearchParams({ field, value, id: id || 0 })}`),
  saveUser: (payload) => post('/users/save.php', payload),
  toggleUser: (id) => post('/users/toggle-status.php', { id }),

  // Brand & Credit
  brand: () => request('/brand/get.php'),
  saveBrand: (formData) => request('/brand/save.php', { method: 'POST', body: formData }),

  // SEO
  seo: () => request('/seo/get.php'),
  saveSeo: (payload) => post('/seo/save.php', payload),

  // Email
  emailSettings: () => request('/email/get.php'),
  saveEmail: (payload) => post('/email/save.php', payload),
  testEmail: (to) => post('/email/test.php', { to }),
};
