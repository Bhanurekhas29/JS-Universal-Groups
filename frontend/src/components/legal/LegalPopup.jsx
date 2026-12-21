import { useEffect, useMemo, useRef } from 'react';
import { X } from 'lucide-react';
import './legal-popup.css';

// "## Heading", "- bullet", anything else is a paragraph (blank line starts a new one). Shown as text only, never as HTML.
function parse(body) {
  const blocks = [];
  let para = [];
  let list = [];
  const flush = () => {
    if (para.length) { blocks.push({ t: 'p', v: para.join('\n') }); para = []; }
    if (list.length) { blocks.push({ t: 'ul', v: list }); list = []; }
  };
  (body || '').split('\n').forEach((raw) => {
    const line = raw.trim();
    if (!line) { flush(); return; }
    if (line.startsWith('## ')) { flush(); blocks.push({ t: 'h', v: line.slice(3) }); return; }
    if (/^[-*] /.test(line)) { if (para.length) flush(); list.push(line.slice(2)); return; }
    if (list.length) flush();
    para.push(line);
  });
  flush();
  return blocks;
}

const fmtDate = (iso) => {
  const d = new Date(`${iso}T00:00:00`);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
};

export default function LegalPopup({ page, onClose }) {
  const closeBtn = useRef(null);
  const box = useRef(null);
  const blocks = useMemo(() => parse(page.body), [page.body]);

  useEffect(() => {
    const prevFocus = document.activeElement;
    const html = document.documentElement;
    const prevOverflow = html.style.overflow;
    const prevPad = html.style.paddingRight;
    const y = window.scrollY;
    const bar = window.innerWidth - html.clientWidth; // keep the scrollbar's space so the page does not shift
    html.style.overflow = 'hidden';
    if (bar > 0) html.style.paddingRight = `${bar}px`;
    closeBtn.current?.focus();
    const key = (e) => {
      if (e.key === 'Escape') { onClose(); return; }
      if (e.key === 'Tab' && box.current) {
        const f = [...box.current.querySelectorAll('button, [href], [tabindex]:not([tabindex="-1"])')];
        if (!f.length) return;
        const first = f[0]; const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener('keydown', key);
    return () => {
      document.removeEventListener('keydown', key);
      html.style.overflow = prevOverflow;
      html.style.paddingRight = prevPad;
      window.scrollTo({ top: y, left: 0, behavior: 'instant' });
      prevFocus?.focus?.();
    };
  }, [onClose]);

  return (
    <div className="lg-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="lg-box" ref={box} role="dialog" aria-modal="true" aria-labelledby="lg-title">
        <div className="lg-head">
          <div>
            <h2 id="lg-title" className="lg-title">{page.title}</h2>
            {page.updated_on && <p className="lg-date">Last updated: {fmtDate(page.updated_on)}</p>}
          </div>
          <button type="button" className="lg-x" ref={closeBtn} onClick={onClose} aria-label="Close"><X size={20} aria-hidden="true" /></button>
        </div>
        <div className="lg-body" tabIndex={0}>
          {blocks.length === 0 && <p>This page will be updated soon.</p>}
          {blocks.map((b, i) => (b.t === 'h' ? <h3 key={i}>{b.v}</h3>
            : b.t === 'ul' ? <ul key={i}>{b.v.map((x, k) => <li key={k}>{x}</li>)}</ul>
              : <p key={i}>{b.v}</p>))}
        </div>
        <div className="lg-foot">
          <button type="button" className="lg-close" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}
