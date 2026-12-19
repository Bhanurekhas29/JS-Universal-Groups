import { useEffect, useRef, useState } from 'react';
import './reveal.css';

// Scroll reveal for public sections: fades and rises into place when scrolled into view (once).
// Usage: <Reveal delay={120} variant="left|right|zoom|flip|blur">...</Reveal>. Children stay visible without JS / with reduced motion.
export default function Reveal({ as: Tag = 'div', delay = 0, variant = '', className = '', children, ...rest }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || shown) return undefined;
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setShown(true);
      return undefined;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [shown]);

  return (
    <Tag ref={ref} className={`reveal${variant ? ` reveal--${variant}` : ''}${shown ? ' is-in' : ''} ${className}`} style={{ transitionDelay: `${delay}ms` }} {...rest}>
      {children}
    </Tag>
  );
}
