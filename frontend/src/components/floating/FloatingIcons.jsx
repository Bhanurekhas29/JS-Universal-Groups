import { useEffect, useRef, useState } from 'react';
import { Phone, Mail } from 'lucide-react';
import { api } from '../../services/api.js';
import './floating-icons.css';

const CACHE_KEY = 'jsg_floating_cache';
const POS_KEY = 'jsg_floating_pos';
// Lucide has no brand icons, so WhatsApp is drawn here
function WhatsAppIcon({ size = 26 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12.04 2a9.9 9.9 0 0 0-8.5 14.95L2 22l5.2-1.5A9.93 9.93 0 1 0 12.04 2Zm0 18.1a8.1 8.1 0 0 1-4.13-1.13l-.3-.18-3.08.89.92-3-.2-.31a8.1 8.1 0 1 1 6.79 3.73Zm4.45-6.06c-.24-.12-1.44-.71-1.66-.79-.22-.08-.39-.12-.55.12-.16.24-.63.79-.77.95-.14.16-.28.18-.52.06a6.6 6.6 0 0 1-3.28-2.87c-.25-.43.25-.4.71-1.32.08-.16.04-.3-.02-.42-.06-.12-.55-1.32-.75-1.81-.2-.47-.4-.41-.55-.42h-.47c-.16 0-.42.06-.64.3-.22.24-.84.82-.84 2s.86 2.32.98 2.48c.12.16 1.7 2.6 4.12 3.64 1.53.66 2.13.72 2.9.6.47-.07 1.44-.59 1.64-1.16.2-.57.2-1.05.14-1.16-.06-.1-.22-.16-.46-.28Z" />
    </svg>
  );
}
const ICONS = { whatsapp: WhatsAppIcon, call: Phone, email: Mail };

const readJson = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };

// Round WhatsApp / Call / Email buttons. Content comes from Admin > Pages > Floating Icons.
// On a phone the stack can be dragged to another spot (remembered on that phone); on a computer it stays fixed.
export default function FloatingIcons() {
  const [items, setItems] = useState(() => readJson(CACHE_KEY) || []);
  const [pos, setPos] = useState(() => readJson(POS_KEY)); // { x, y } of the top-left corner, or null = default corner
  const [drag, setDrag] = useState(false);
  const [open, setOpen] = useState(-1); // which icon's menu is open
  const [copied, setCopied] = useState(false);
  const box = useRef(null);
  const st = useRef(null);

  useEffect(() => {
    let on = true;
    api.publicFloatingIcons().then((d) => { if (on) { setItems(d.items); localStorage.setItem(CACHE_KEY, JSON.stringify(d.items)); } }).catch(() => {});
    return () => { on = false; };
  }, []);

  // Keep a saved spot on screen if the window gets smaller
  useEffect(() => {
    const fit = () => setPos((p) => {
      if (!p || !box.current) return p;
      const r = box.current.getBoundingClientRect();
      return { x: Math.min(Math.max(8, p.x), Math.max(8, innerWidth - r.width - 8)), y: Math.min(Math.max(8, p.y), Math.max(8, innerHeight - r.height - 8)) };
    });
    fit();
    addEventListener('resize', fit);
    return () => removeEventListener('resize', fit);
  }, [items.length]);

  // Close the menu on outside tap or Escape
  useEffect(() => {
    if (open < 0) return undefined;
    const out = (e) => { if (!box.current?.contains(e.target)) setOpen(-1); };
    const esc = (e) => { if (e.key === 'Escape') setOpen(-1); };
    document.addEventListener('pointerdown', out);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('pointerdown', out); document.removeEventListener('keydown', esc); };
  }, [open]);

  const copy = async (text) => {
    try { await navigator.clipboard.writeText(text); } catch {
      const t = document.createElement('textarea'); t.value = text; document.body.appendChild(t); t.select(); document.execCommand('copy'); t.remove();
    }
    setCopied(true);
    setTimeout(() => { setCopied(false); setOpen(-1); }, 1200);
  };

  if (!items.length) return null;

  const touchOnly = () => matchMedia('(pointer: coarse)').matches;
  const down = (e) => {
    if (!touchOnly() || e.pointerType === 'mouse') return;
    const r = box.current.getBoundingClientRect();
    st.current = { sx: e.clientX, sy: e.clientY, ox: r.left, oy: r.top, w: r.width, h: r.height, moved: false };
  };
  const move = (e) => {
    const s = st.current;
    if (!s) return;
    const dx = e.clientX - s.sx; const dy = e.clientY - s.sy;
    if (!s.moved && Math.hypot(dx, dy) < 10) return;
    if (!s.moved) { s.moved = true; setDrag(true); box.current.setPointerCapture?.(e.pointerId); }
    setPos({ x: Math.min(Math.max(8, s.ox + dx), innerWidth - s.w - 8), y: Math.min(Math.max(8, s.oy + dy), innerHeight - s.h - 8) });
  };
  const up = () => {
    const s = st.current;
    st.current = null;
    if (s?.moved) {
      setDrag(false);
      setPos((p) => { if (p) localStorage.setItem(POS_KEY, JSON.stringify(p)); return p; });
      box.current.dataset.dragged = '1';
      setTimeout(() => { if (box.current) delete box.current.dataset.dragged; }, 80);
    }
  };
  // A drag must not open the link under the finger
  const click = (e) => { if (box.current?.dataset.dragged) e.preventDefault(); };

  return (
    <ul
      ref={box}
      className={`fi${drag ? ' is-dragging' : ''}`}
      style={pos ? { left: pos.x, top: pos.y, right: 'auto', bottom: 'auto' } : undefined}
      aria-label="Quick contact"
      onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onClickCapture={click}
    >
      {items.map((it, i) => {
        const Icon = ICONS[it.type] || Mail;
        const inner = (<><span className="fi-ring" aria-hidden="true" /><Icon size={26} aria-hidden="true" /><span className="fi-tip" aria-hidden="true">{it.label}</span></>);
        if (!it.options) {
          return (
            <li key={`${it.type}${i}`}>
              <a className={`fi-btn fi-btn--${it.type}`} href={it.href} aria-label={it.label} title={it.label} draggable="false">{inner}</a>
            </li>
          );
        }
        const isOpen = open === i;
        return (
          <li key={`${it.type}${i}`} className={isOpen ? 'is-open' : ''}>
            <button type="button" className={`fi-btn fi-btn--${it.type}`} aria-label={it.label} aria-expanded={isOpen} aria-haspopup="true" onClick={() => setOpen(isOpen ? -1 : i)}>{inner}</button>
            {isOpen && (
              <div className="fi-menu" role="menu" aria-label={it.label}>
                {it.options.map((o, k) => (o.copy
                  ? <button key={k} type="button" role="menuitem" className="fi-opt" onClick={() => copy(o.copy)}>{copied ? 'Copied!' : o.label}</button>
                  : <a key={k} role="menuitem" className="fi-opt" href={o.href} {...(o.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})} draggable="false" onClick={() => setOpen(-1)}>{o.label}{o.detail && <small>{o.detail}</small>}</a>))}
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
