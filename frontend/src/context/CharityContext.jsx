import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { api } from '../services/api.js';
import CharityPopup from '../components/charity/CharityPopup.jsx';

// The Charitable Trust popup (Admin > Pages > Charitable Trust Popup). Every link or button on the site
// that points to /charitable-trust opens it on top of the current page.
export const CHARITY_PATH = '/charitable-trust';
const CACHE_KEY = 'jsg_charity_cache';
const Ctx = createContext({ open: () => {} });

const readCache = () => { try { return JSON.parse(localStorage.getItem(CACHE_KEY)) || null; } catch { return null; } };

export function CharityProvider({ children }) {
  const [data, setData] = useState(readCache);
  const [current, setCurrent] = useState(null); // { fromRoute }
  const navigate = useNavigate();
  const { pathname } = useLocation();

  useEffect(() => {
    let on = true;
    api.publicCharityPopup().then((d) => {
      if (!on) return;
      setData(d);
      localStorage.setItem(CACHE_KEY, JSON.stringify(d));
    }).catch(() => {});
    return () => { on = false; };
  }, []);

  const open = useCallback((fromRoute = false) => setCurrent({ fromRoute }), []);
  const close = useCallback(() => {
    const fromRoute = current?.fromRoute;
    setCurrent(null);
    if (fromRoute) navigate('/', { replace: true });
  }, [current, navigate]);

  // Capture phase: runs before the router handles the click, so the visitor stays on the page they were on.
  useEffect(() => {
    const onClick = (e) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; // "open in new tab" still works
      const a = e.target.closest?.('a[href]');
      if (!a || a.origin !== window.location.origin || a.pathname !== CHARITY_PATH) return;
      e.preventDefault();
      open(false);
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, [open]);

  useEffect(() => { setCurrent((c) => (c && !c.fromRoute ? null : c)); }, [pathname]); // browser Back closes it

  return (
    <Ctx.Provider value={{ open }}>
      {children}
      {current && data && <CharityPopup data={data} onClose={close} />}
    </Ctx.Provider>
  );
}

export const useCharity = () => useContext(Ctx);
