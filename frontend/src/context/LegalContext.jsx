import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api.js';
import LegalPopup from '../components/legal/LegalPopup.jsx';

// Legal pages (Privacy Policy, Terms of Service, Disclaimer) open as popups. Text comes from Admin > Pages > Legal Pages.
const CACHE_KEY = 'jsg_legal_cache';
export const LEGAL_PATHS = { '/privacy-policy': 'privacy-policy', '/terms-of-service': 'terms-of-service', '/disclaimer': 'disclaimer' };
const Ctx = createContext({ open: () => {}, isHidden: () => false });

const readCache = () => { try { return JSON.parse(localStorage.getItem(CACHE_KEY)) || []; } catch { return []; } };

export function LegalProvider({ children }) {
  const [pages, setPages] = useState(readCache);
  const [current, setCurrent] = useState(null); // { slug, fromRoute }
  const navigate = useNavigate();

  useEffect(() => {
    let on = true;
    api.publicLegalPages().then((d) => { if (on) { setPages(d.items); localStorage.setItem(CACHE_KEY, JSON.stringify(d.items)); } }).catch(() => {});
    return () => { on = false; };
  }, []);

  const open = useCallback((slug, fromRoute = false) => setCurrent({ slug, fromRoute }), []);
  const close = useCallback(() => {
    setCurrent((c) => { if (c?.fromRoute) navigate('/', { replace: true }); return null; });
  }, [navigate]);

  const page = current && pages.find((p) => p.slug === current.slug);
  return (
    <Ctx.Provider value={{ open, isHidden: (href) => !!LEGAL_PATHS[href] && pages.length > 0 && !pages.some((p) => p.slug === LEGAL_PATHS[href]) }}>
      {children}
      {page && <LegalPopup page={page} onClose={close} />}
    </Ctx.Provider>
  );
}

export const useLegal = () => useContext(Ctx);
