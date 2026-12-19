import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

// Dialog with a fixed title bar and a fixed footer. On phones it becomes a full-screen sheet.
// busy = true blocks closing while a save is running.
export default function Sheet({ title, titleId, onClose, footer, children, size = 'md', busy = false }) {
  const boxRef = useRef(null);
  const closeRef = useRef(onClose);
  closeRef.current = busy ? () => {} : onClose;

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && closeRef.current();
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    boxRef.current?.querySelector('input:not([disabled]), select, textarea, button.ac-sheet-x')?.focus();
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, []);

  return (
    <div className="ac-backdrop" onMouseDown={(e) => e.target === e.currentTarget && closeRef.current()}>
      <div className={`ac-sheet ac-sheet--${size}`} role="dialog" aria-modal="true" aria-labelledby={titleId} ref={boxRef}>
        <header className="ac-sheet-head">
          <h2 id={titleId}>{title}</h2>
          <button type="button" className="ac-sheet-x" aria-label="Close" onClick={() => closeRef.current()}><X size={20} /></button>
        </header>
        <div className="ac-sheet-body">{children}</div>
        {footer && <footer className="ac-sheet-foot">{footer}</footer>}
      </div>
    </div>
  );
}
