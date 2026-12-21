// Brand configuration. Keep in sync with src/styles/theme.css.
// Components must read the name, tagline, colors, fonts and paths from here.

export const brand = {
  name: 'JS Universal Groups',
  tagline: 'Companies LLC · Dubai & India',

  // Live website opened by the admin "View website" icon
  websiteUrl: import.meta.env.VITE_WEBSITE_URL || 'http://localhost:5173/',

  fonts: {
    heading: 'Playfair Display',
    body: 'Raleway',
  },

  colors: {
    primary: '#071830',
    secondary: '#1A2B4C',
    accent: '#C99A2E',
    accent2: '#128C7E',
    background: '#F5F3F6',
    text: '#071830',
  },

  // Logo paths (files go in frontend/public/images/). Add once the logos are provided.
  logos: {
    company: '/images/js-universal-groups-logo.png',
    website: '/images/js-universal-groups-logo.png',
  },

  // Admin login page text (placeholder, edit freely)
  adminLogin: {
    background: '/images/login-bg.webp',
    badge: 'ADMIN PANEL',
    forgotTitle: 'Forgot password?',
    forgotSubtitle: 'Enter your email and we will send reset instructions.',
  },
};

// API base URL. In dev the Vite proxy forwards /api to the PHP server.
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

// Base URL for backend images. The API returns relative paths such as
// media/products/abc123.jpg and the full URL is always built here.
export const MEDIA_BASE_URL = import.meta.env.VITE_MEDIA_BASE_URL || '';
export const mediaUrl = (relativePath) =>
  relativePath ? `${MEDIA_BASE_URL}/${String(relativePath).replace(/^\/+/, '')}` : '';

// Password rules (the backend enforces the same rules)
export const PASSWORD_MIN_LENGTH = 8;
export function passwordRuleError(password) {
  if (password.length < PASSWORD_MIN_LENGTH) return `Password must be at least ${PASSWORD_MIN_LENGTH} characters.`;
  if (!/[A-Z]/.test(password)) return 'Password must contain at least one capital letter.';
  if (!/[0-9]/.test(password)) return 'Password must contain at least one number.';
  if (!/[^A-Za-z0-9]/.test(password)) return 'Password must contain at least one special character.';
  return null;
}

// Live checklist used by every "set password" form
export const passwordRules = [
  { key: 'length', label: `At least ${PASSWORD_MIN_LENGTH} characters`, test: (p) => p.length >= PASSWORD_MIN_LENGTH },
  { key: 'upper', label: 'One capital letter', test: (p) => /[A-Z]/.test(p) },
  { key: 'number', label: 'One number', test: (p) => /[0-9]/.test(p) },
  { key: 'special', label: 'One special character', test: (p) => /[^A-Za-z0-9]/.test(p) },
];

export default brand;
