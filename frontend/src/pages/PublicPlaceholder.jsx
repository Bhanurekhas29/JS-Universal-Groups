import { useLocation } from 'react-router-dom';
import { useHeaderData } from '../context/HeaderContext.jsx';
import { useFooterData } from '../context/FooterContext.jsx';
import { PAGE_ROUTES } from '../components/header/routes.js';

// Placeholder for pages that are built in a later part: shows only the page name taken from the menus.
export default function PublicPlaceholder() {
  const { pathname } = useLocation();
  const header = useHeaderData().data;
  const footer = useFooterData().data;
  const fromHeader = header?.links?.find((l) => PAGE_ROUTES[l.page_key] === pathname);
  const all = [...(footer?.quick?.links || []), ...(footer?.legal || [])];
  const label = fromHeader?.label || all.find((l) => l.href === pathname)?.label;
  return (
    <main style={{ padding: '3rem 1rem', textAlign: 'center' }}>
      <h1>{label || pathname.replace(/^\//, '').split('-').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ') || 'Page'}</h1>
      <p>This page is coming soon.</p>
    </main>
  );
}
