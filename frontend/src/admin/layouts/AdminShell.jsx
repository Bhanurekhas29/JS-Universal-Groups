import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from '../components/Sidebar.jsx';
import Topbar from '../components/Topbar.jsx';
import { NotificationsProvider } from '../NotificationsContext.jsx';

const DESKTOP_QUERY = '(min-width: 1024px)';

function useIsDesktop() {
  const [match, setMatch] = useState(() => window.matchMedia(DESKTOP_QUERY).matches);
  useEffect(() => {
    const mq = window.matchMedia(DESKTOP_QUERY);
    const onChange = (e) => setMatch(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return match;
}

// Layout for every page after login: sidebar + top bar + content area.
export default function AdminShell() {
  const isDesktop = useIsDesktop();
  const { pathname } = useLocation();
  const [navOpen, setNavOpen] = useState(false);
  const drawerOpen = navOpen && !isDesktop;
  const closeNav = () => setNavOpen(false);

  // Drawer: close on Esc and lock background scrolling while open
  useEffect(() => {
    if (!drawerOpen) return undefined;
    const onKey = (e) => e.key === 'Escape' && setNavOpen(false);
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [drawerOpen]);

  return (
    <NotificationsProvider>
      <div className="shell">
        <Sidebar open={drawerOpen} onClose={closeNav} isDesktop={isDesktop} />
        <div className={`sb-overlay${drawerOpen ? ' is-visible' : ''}`} onClick={closeNav} aria-hidden="true" />
        <div className="shell-col">
          <Topbar navOpen={drawerOpen} onMenuClick={() => setNavOpen((o) => !o)} />
          <main className="shell-main">
            <div key={pathname} className="admin-page-in"><Outlet /></div>
          </main>
        </div>
      </div>
    </NotificationsProvider>
  );
}
