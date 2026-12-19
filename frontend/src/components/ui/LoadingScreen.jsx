import { useEffect, useState } from 'react';
import { useBrand } from '../../context/BrandContext.jsx';
import { LoadingArt } from './Illustrations.jsx';
import './loading-screen.css';

const KEY = 'jsg_loaded';
const MIN_MS = 1100;

// Branded loading screen: shown once per browser session when the website first opens, then fades out.
// Skipped with "reduce motion" and when the page was already opened in this session.
function shouldShow() {
  try {
    if (sessionStorage.getItem(KEY)) return false;
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

export default function LoadingScreen() {
  const brand = useBrand();
  const [phase, setPhase] = useState(() => (shouldShow() ? 'show' : 'gone'));

  useEffect(() => {
    if (phase !== 'show') return undefined;
    try { sessionStorage.setItem(KEY, '1'); } catch { /* storage blocked: it just shows again next time */ }
    const start = Date.now();
    let t2;
    const finish = () => {
      const wait = Math.max(0, MIN_MS - (Date.now() - start));
      t2 = setTimeout(() => setPhase('hide'), wait);
    };
    if (document.readyState === 'complete') finish();
    else window.addEventListener('load', finish, { once: true });
    const safety = setTimeout(() => setPhase('hide'), 4000); // never block the site
    return () => { clearTimeout(t2); clearTimeout(safety); window.removeEventListener('load', finish); };
  }, [phase]);

  useEffect(() => {
    if (phase !== 'hide') return undefined;
    const t = setTimeout(() => setPhase('gone'), 600);
    return () => clearTimeout(t);
  }, [phase]);

  if (phase === 'gone') return null;
  return (
    <div className={`ls${phase === 'hide' ? ' is-hiding' : ''}`} role="status" aria-live="polite" aria-label={`${brand.name} is loading`}>
      <div className="ls-box">
        <img className="ls-logo" src={brand.logo} alt="" />
        <LoadingArt />
        <span className="ls-bar" aria-hidden="true"><span /></span>
      </div>
    </div>
  );
}
