import { MessageSquareText, ChevronDown } from 'lucide-react';
import { waLink } from './routes.js';

// The green WhatsApp button. One desk: opens WhatsApp directly. Several: shows the desk choice
// (a dropdown on desktop, a bottom sheet on phones, an inline list inside the drawer).
export default function DeskMenu({ button, desks, open, onToggle, onClose, variant }) {
  if (!button.enabled || desks.length === 0) return null;

  const single = desks.length === 1;
  const label = (
    <>
      <MessageSquareText size={19} aria-hidden="true" />
      <span>{button.label}</span>
      {!single && <ChevronDown size={16} className={`ph-chev${open ? ' is-open' : ''}`} aria-hidden="true" />}
    </>
  );

  return (
    <div className={`ph-desk ph-desk--${variant}`}>
      {single ? (
        <a className="ph-wa" href={waLink(desks[0].digits, button.message)} target="_blank" rel="noopener noreferrer">{label}</a>
      ) : (
        <button type="button" className="ph-wa" aria-expanded={open} aria-haspopup="true" onClick={onToggle}>{label}</button>
      )}

      {!single && open && (
        <>
          {variant === 'bar' && <div className="ph-sheet-back" onClick={onClose} aria-hidden="true" />}
          <div className="ph-desk-list" role="menu" aria-label={button.menu_title || button.label}>
            {button.menu_title && <p className="ph-desk-title">{button.menu_title}</p>}
            {desks.map((d) => (
              <a key={d.digits} role="menuitem" className={`ph-desk-item${d.key ? ` ph-desk-item--${d.key}` : ''}`} href={waLink(d.digits, button.message)} target="_blank" rel="noopener noreferrer" onClick={onClose}>
                <MessageSquareText size={20} aria-hidden="true" />
                <span><strong>{d.name}</strong><small>{d.number}</small></span>
              </a>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
