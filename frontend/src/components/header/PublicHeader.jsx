import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Globe, Mail, Phone, MessageSquareText, Menu, X } from 'lucide-react';
import { useBrand } from '../../context/BrandContext.jsx';
import { useHeaderData } from '../../context/HeaderContext.jsx';
import DeskMenu from './DeskMenu.jsx';
import { PAGE_ROUTES, FALLBACK_LINKS } from './routes.js';
import './header.css';

const deskIcons = [Phone, MessageSquareText];

export default function PublicHeader() {
  const brand = useBrand();
  const { data, failed } = useHeaderData();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [deskOpen, setDeskOpen] = useState(false);
  const barRef = useRef(null);

  const strip = data?.strip;
  const desks = data?.desks || [];
  const button = data?.button || { enabled: false };
  const links = data?.links || (failed ? FALLBACK_LINKS : null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close menus when the page changes
  useEffect(() => {
    setDrawer(false);
    setDeskOpen(false);
  }, [location.pathname]);

  // Drawer: Esc closes, page scroll is locked
  useEffect(() => {
    if (!drawer) return undefined;
    const onKey = (e) => e.key === 'Escape' && setDrawer(false);
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [drawer]);

  // Desk choice: Esc or a click outside closes it
  useEffect(() => {
    if (!deskOpen) return undefined;
    const onKey = (e) => e.key === 'Escape' && setDeskOpen(false);
    const onDown = (e) => {
      if (!e.target.closest('.ph-desk')) setDeskOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onDown);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onDown);
    };
  }, [deskOpen]);

  const showStrip = strip?.show && (strip.text || strip.email || desks.length > 0);

  return (
    <header className={`ph${scrolled ? ' is-scrolled' : ''}`} ref={barRef}>
      {showStrip && (
        <div className="ph-strip">
          <div className="ph-wrap">
            {/* Desktop strip */}
            <div className="ph-strip-full">
              <div className="ph-strip-left">
                {strip.text && <span className="ph-strip-item"><Globe size={17} aria-hidden="true" />{strip.text}</span>}
                {strip.email && <a className="ph-strip-item" href={`mailto:${strip.email}`}><Mail size={17} aria-hidden="true" />{strip.email}</a>}
              </div>
              <div className="ph-strip-right">
                {desks.map((d, i) => {
                  const Icon = deskIcons[i % deskIcons.length];
                  return <a key={d.digits} className="ph-strip-item" href={`tel:+${d.digits}`}><Icon size={17} aria-hidden="true" />{d.label}: {d.number}</a>;
                })}
              </div>
            </div>
            {/* Phone strip: slim icon buttons */}
            <div className="ph-strip-slim">
              {strip.email && <a href={`mailto:${strip.email}`} aria-label={`Email ${strip.email}`}><Mail size={18} aria-hidden="true" /><span>Email</span></a>}
              {desks.map((d, i) => {
                const Icon = deskIcons[i % deskIcons.length];
                return <a key={d.digits} href={`tel:+${d.digits}`} aria-label={`Call ${d.label} ${d.number}`}><Icon size={18} aria-hidden="true" /><span>{d.label}</span></a>;
              })}
            </div>
          </div>
        </div>
      )}

      <div className="ph-main">
        <div className="ph-wrap ph-main-row">
          <Link to="/" className="ph-brand" aria-label={`${brand.name} home`}>
            <img src={brand.headerLogo} alt="" />
            <span className="ph-brand-text">
              <strong>{brand.name}</strong>
              {brand.tagline && <small>{brand.tagline}</small>}
            </span>
          </Link>

          <nav className="ph-nav" aria-label="Main menu">
            {links
              ? links.map((l) => (
                  <NavLink key={l.page_key} to={PAGE_ROUTES[l.page_key] || '/'} end={l.page_key === 'home'} className={({ isActive }) => `ph-link${isActive ? ' is-active' : ''}`}>
                    {l.label}
                  </NavLink>
                ))
              : [1, 2, 3, 4, 5].map((n) => <span key={n} className="ph-link ph-skel" aria-hidden="true" />)}
          </nav>

          <div className="ph-actions">
            <DeskMenu button={button} desks={desks} open={deskOpen} onToggle={() => setDeskOpen((o) => !o)} onClose={() => setDeskOpen(false)} variant="bar" />
            <button type="button" className="ph-burger" aria-label="Open menu" aria-expanded={drawer} aria-controls="ph-drawer" onClick={() => setDrawer(true)}>
              <Menu size={24} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Phone / tablet drawer */}
      <div className={`ph-overlay${drawer ? ' is-open' : ''}`} onClick={() => setDrawer(false)} aria-hidden="true" />
      <aside id="ph-drawer" className={`ph-drawer${drawer ? ' is-open' : ''}`} aria-label="Menu" inert={!drawer}>
        <div className="ph-drawer-head">
          <span>{brand.name}</span>
          <button type="button" className="ph-burger" aria-label="Close menu" onClick={() => setDrawer(false)}><X size={24} aria-hidden="true" /></button>
        </div>
        <nav className="ph-drawer-nav" aria-label="Mobile menu">
          {(links || []).map((l) => (
            <NavLink key={l.page_key} to={PAGE_ROUTES[l.page_key] || '/'} end={l.page_key === 'home'} className={({ isActive }) => `ph-dlink${isActive ? ' is-active' : ''}`}>
              {l.label}
            </NavLink>
          ))}
        </nav>
        <DeskMenu button={button} desks={desks} open={deskOpen} onToggle={() => setDeskOpen((o) => !o)} onClose={() => { setDeskOpen(false); setDrawer(false); }} variant="drawer" />
        {(strip?.email || desks.length > 0) && (
          <div className="ph-drawer-contact">
            {strip.email && <a href={`mailto:${strip.email}`}><Mail size={17} aria-hidden="true" />{strip.email}</a>}
            {desks.map((d, i) => {
              const Icon = deskIcons[i % deskIcons.length];
              return <a key={d.digits} href={`tel:+${d.digits}`}><Icon size={17} aria-hidden="true" />{d.label}: {d.number}</a>;
            })}
          </div>
        )}
      </aside>
    </header>
  );
}
