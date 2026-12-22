// Simple line icons for the footer social links (the icon library has no brand logos).
const p = { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.9, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true };

export const SOCIAL_ICONS = {
  youtube: <svg {...p}><rect x="2" y="5" width="20" height="14" rx="4" /><path d="M10 9.2v5.6l5-2.8z" fill="currentColor" /></svg>,
  facebook: <svg {...p}><path d="M15 3h-2.5A4.5 4.5 0 0 0 8 7.5V10H5v4h3v7h4v-7h3l1-4h-4V7.5c0-.3.2-.5.5-.5H15z" /></svg>,
  instagram: <svg {...p}><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.3" cy="6.7" r="0.6" fill="currentColor" /></svg>,
  twitter: <svg {...p} strokeWidth="0" fill="currentColor"><path d="M17.5 3h3.2l-7 8 8.3 10h-6.5l-5-6.3L4.7 21H1.5l7.5-8.6L1 3h6.7l4.5 5.7zM16.4 19h1.8L7.7 4.9H5.8z" /></svg>,
  google: <svg {...p}><path d="M20.6 7.5A9 9 0 1 0 21 12h-8.5" /></svg>,
  linkedin: <svg {...p}><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z" /><rect x="2" y="9" width="4" height="12" /><circle cx="4" cy="4" r="2" /></svg>,
};
