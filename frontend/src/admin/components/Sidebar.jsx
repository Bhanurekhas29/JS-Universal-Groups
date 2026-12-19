import { NavLink } from 'react-router-dom';
import { useBrand } from '../../context/BrandContext.jsx';
import { menuGroups, menuItems } from '../config/menu.js';
import { useAuth } from '../AuthContext.jsx';
import { useNotifications } from '../NotificationsContext.jsx';
import { canView } from '../permissions.js';
import '../sidebar.css';

// Admin sidebar. The menu is built from config/menu.js and filtered by the user's permissions.
// Desktop: fixed on the left. Tablet/mobile: off-canvas drawer controlled by the top bar hamburger.
export default function Sidebar({ open, onClose, isDesktop }) {
  const { admin } = useAuth();
  const { count } = useNotifications();
  const brand = useBrand();

  const visible = menuItems.filter((item) => canView(admin, item));
  // A group with no visible items is hidden
  const groups = Object.entries(menuGroups)
    .map(([id, g]) => ({ id, label: g.label, items: visible.filter((i) => i.group === id) }))
    .filter((g) => g.items.length > 0);

  return (
    <aside id="admin-sidebar" className={`sb${open ? ' is-open' : ''}`} aria-label="Admin menu" inert={!isDesktop && !open}>
      <div className="sb-head">
        <div className="sb-logo">
          <img src={brand.logo} alt={`${brand.name} logo`} />
        </div>
        <div className="sb-name">{brand.name}</div>
        <div className="sb-tag">ADMIN PANEL</div>
      </div>

      <nav className="sb-nav">
        {groups.map((g) => (
          <div className="sb-group" key={g.id}>
            {g.label && (
              <div className="sb-label">
                <span>{g.label}</span>
              </div>
            )}
            <ul>
              {g.items.map((item) => {
                const Icon = item.icon;
                const badge = item.badge === 'enquiries' ? count : 0;
                return (
                  <li key={item.key}>
                    <NavLink to={item.route} className="sb-item" onClick={onClose}>
                      <Icon size={19} strokeWidth={1.8} aria-hidden="true" />
                      <span className="sb-item-label">{item.label}</span>
                      {badge > 0 && (
                        <span key={badge} className="sb-count" aria-label={`${badge} unread`}>
                          {badge > 99 ? '99+' : badge}
                        </span>
                      )}
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
    </aside>
  );
}
