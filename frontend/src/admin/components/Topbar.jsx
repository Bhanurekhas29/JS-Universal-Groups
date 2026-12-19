import { brand } from '../../config/brand.js';
import { MenuIcon, ExternalLinkIcon } from './topbar/icons.jsx';
import Breadcrumb from './topbar/Breadcrumb.jsx';
import GlobalSearch from './topbar/GlobalSearch.jsx';
import NotificationBell from './topbar/NotificationBell.jsx';
import ProfileMenu from './topbar/ProfileMenu.jsx';
import '../topbar.css';

// Top navigation bar shown on every admin page after login.
// The hamburger toggles the sidebar (the sidebar is built in the next section).
export default function Topbar({ navOpen = false, onMenuClick }) {
  return (
    <header className="tb">
      <button type="button" className="tb-icon tb-hamburger" aria-label="Toggle menu" aria-expanded={navOpen} aria-controls="admin-sidebar" onClick={onMenuClick}>
        <MenuIcon />
      </button>

      <Breadcrumb />
      <GlobalSearch />
      <div className="tb-spacer" />

      <a className="tb-icon tb-tip" href={brand.websiteUrl} target="_blank" rel="noopener noreferrer" aria-label="View website" data-tip="View website">
        <ExternalLinkIcon />
      </a>
      <NotificationBell />
      <ProfileMenu />
    </header>
  );
}
