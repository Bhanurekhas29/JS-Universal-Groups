import { useEffect, useRef, useState } from 'react';

// Shows a number like "8+" or "12,000+" counting up from 0 when it appears. Any text without digits is shown as is.
export default function CountUp({ value, duration = 1200 }) {
  const m = /^(\D*)(\d[\d,]*)(.*)$/.exec(value || '');
  const target = m ? parseInt(m[2].replace(/,/g, ''), 10) : null;
  const [n, setN] = useState(target);
  const raf = useRef(0);

  useEffect(() => {
    if (target === null) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setN(target); return undefined; }
    const start = performance.now();
    const tick = (t) => {
      const p = Math.min(1, (t - start) / duration);
      setN(Math.round(target * (1 - (1 - p) ** 3)));
      if (p < 1) raf.current = requestAnimationFrame(tick);
    };
    setN(0);
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [target, duration, value]);

  if (!m) return <>{value}</>;
  const hasComma = m[2].includes(',');
  return <>{m[1]}{hasComma ? n.toLocaleString('en-US') : n}{m[3]}</>;
}
