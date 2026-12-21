import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

// After every page change: open the new page at the top, except when a button sent the visitor
// to the Contact form (/contact?job=... or a button that says it opens the form). Then scroll to the form once it has loaded.
export default function ScrollManager() {
  const { pathname, search, hash, state } = useLocation();

  useEffect(() => {
    if (hash) return undefined; // anchors handle themselves
    const wantsForm = pathname === '/contact' && (new URLSearchParams(search).has('job') || !!state?.toForm);
    if (!wantsForm) {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      return undefined;
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let tries = 0;
    let timer;
    const find = () => {
      const card = document.querySelector('.ci-form-card');
      if (card) {
        card.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
        return;
      }
      if (++tries < 40) timer = setTimeout(find, 100); // the form appears after its content loads
    };
    timer = setTimeout(find, 100);
    return () => clearTimeout(timer);
  }, [pathname, search, hash, state]);

  return null;
}
